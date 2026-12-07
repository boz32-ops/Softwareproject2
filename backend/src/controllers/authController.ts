import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { ENV } from '../config/env';
import { registerSchema, loginSchema, updateProfileSchema } from '../validators/authValidator';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAuditEvent } from '../services/auditService';

function generateToken(user: IUser): string {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    ENV.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'Email is already registered.' });
      return;
    }

    // Always create as resident (prevent privilege escalation)
    const newUser = await User.create({
      name: validatedData.name,
      email: validatedData.email,
      password: validatedData.password,
      phone: validatedData.phone,
      area: validatedData.area,
      ward: validatedData.ward,
      district: validatedData.district || 'Dhaka',
      role: 'resident',
      isVerified: true,
    });

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        area: newUser.area,
        ward: newUser.ward,
        district: newUser.district,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        area: user.area,
        ward: user.ward,
        district: user.district,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        area: req.user.area,
        ward: req.user.ward,
        district: req.user.district,
        phone: req.user.phone,
        createdAt: req.user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const validated = updateProfileSchema.parse(req.body);
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (validated.currentPassword && validated.newPassword) {
      const isMatch = await user.comparePassword(validated.currentPassword);
      if (!isMatch) {
        res.status(400).json({ success: false, message: 'Current password does not match.' });
        return;
      }
      user.password = validated.newPassword;
    }

    if (validated.name) user.name = validated.name;
    if (validated.phone !== undefined) user.phone = validated.phone;
    if (validated.area) user.area = validated.area;
    if (validated.ward !== undefined) user.ward = validated.ward;
    if (validated.district) user.district = validated.district;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        area: user.area,
        ward: user.ward,
        district: user.district,
      },
    });
  } catch (err) {
    next(err);
  }
}
