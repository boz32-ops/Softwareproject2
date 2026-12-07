import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { Report } from '../models/Report';
import { Comment } from '../models/Comment';
import { Vote } from '../models/Vote';
import { Notification } from '../models/Notification';
import { AuditLog } from '../models/AuditLog';

async function seed() {
  console.log('🌱 Starting Amar Elaka Demo Data Seeding for Bozra, Ulipur, Kurigram (বজরা, উলিপুর, কুড়িগ্রাম)...');
  await connectDB();

  // Clear existing collections safely
  console.log('🧹 Clearing old collections...');
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Report.deleteMany({}),
    Comment.deleteMany({}),
    Vote.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  console.log('👤 Seeding default users (Admin, Moderator, Residents) for Bozra, Ulipur, Kurigram...');
  const [admin, moderator, resident1, resident2] = await Promise.all([
    User.create({
      name: 'Rahim Ahmed (Bozra UP Official, Ulipur)',
      email: 'admin@amarelaka.gov.bd',
      password: 'Admin@123456',
      role: 'administrator',
      area: 'Bozra',
      ward: 'Ward 02',
      district: 'Kurigram',
      phone: '+8801711000001',
      isVerified: true,
    }),
    User.create({
      name: 'Nusrat Jahan (Bozra Community Moderator)',
      email: 'moderator@amarelaka.gov.bd',
      password: 'Moderator@123456',
      role: 'moderator',
      area: 'Bozra Bazar',
      ward: 'Ward 01',
      district: 'Kurigram',
      phone: '+8801711000002',
      isVerified: true,
    }),
    User.create({
      name: 'Kabir Hossain',
      email: 'resident@gmail.com',
      password: 'Resident@123456',
      role: 'resident',
      area: 'Bozra High School Road',
      ward: 'Ward 03',
      district: 'Kurigram',
      phone: '+8801811000003',
      isVerified: true,
    }),
    User.create({
      name: 'Farhana Akter',
      email: 'tamim@gmail.com',
      password: 'Resident@123456',
      role: 'resident',
      area: 'Bozra Ghat Road',
      ward: 'Ward 01',
      district: 'Kurigram',
      phone: '+8801911000004',
      isVerified: true,
    }),
  ]);

  console.log('🏢 Seeding local administrative departments for Bozra, Ulipur...');
  const [deptRoads, deptWaste, deptWasa, deptLighting] = await Promise.all([
    Department.create({
      name: 'LGED Ulipur (Local Government Engineering Dept)',
      nameBn: 'স্থানীয় সরকার প্রকৌশল অধিদপ্তর (এলজিইডি উলিপুর, কুড়িগ্রাম)',
      code: 'LGED-ULIPUR',
      description: 'Responsible for rural and union road paving, culverts, and embankment maintenance in Bozra and Ulipur.',
      contactEmail: 'roads@ulipur.kurigram.gov.bd',
      contactPhone: '+88058288001',
      responsibleCategories: ['Road Damage', 'Public Facilities'],
      responsibleAreas: ['Bozra', 'Bozra Bazar', 'Bozra Ghat Road', 'Ulipur'],
      isActive: true,
    }),
    Department.create({
      name: 'Bozra Union Parishad Sanitation & Waste Dept',
      nameBn: 'বজরা ইউনিয়ন পরিষদ পরিচ্ছন্নতা ও বর্জ্য ব্যবস্থাপনা',
      code: 'WMD-BOZRA-UP',
      description: 'Handles Bozra Bazar market waste disposal, community dustbins, and drainage cleaning.',
      contactEmail: 'sanitation@bozraup.gov.bd',
      contactPhone: '+88058288002',
      responsibleCategories: ['Garbage', 'Environment'],
      responsibleAreas: ['Bozra', 'Bozra Bazar', 'Bozra Ghat'],
      isActive: true,
    }),
    Department.create({
      name: 'DPHE Ulipur (Public Health Engineering)',
      nameBn: 'জনস্বাস্থ্য প্রকৌশল অধিদপ্তর (ডিপিএইচই উলিপুর, কুড়িগ্রাম)',
      code: 'DPHE-ULIPUR',
      description: 'Manages deep tube-wells, rural community piped water, and storm flood drainage in Bozra union.',
      contactEmail: 'water@ulipur.kurigram.gov.bd',
      contactPhone: '+88058288003',
      responsibleCategories: ['Water Supply', 'Drainage'],
      responsibleAreas: ['Bozra', 'Bozra High School Road', 'Teesta Embankment Area'],
      isActive: true,
    }),
    Department.create({
      name: 'Kurigram Palli Bidyut Samity (Ulipur Zonal Office)',
      nameBn: 'কুড়িগ্রাম পল্লী বিদ্যুৎ সমিতি (উলিপুর জোনাল অফিস - বজরা শাখা)',
      code: 'PBS-KURIGRAM',
      description: 'Maintains electrical transformers, power distribution lines, and streetlights across Bozra union.',
      contactEmail: 'pbs@ulipur.kurigram.org.bd',
      contactPhone: '+88058288004',
      responsibleCategories: ['Streetlights', 'Electricity'],
      responsibleAreas: ['Bozra', 'Bozra Bazar', 'Bozra Union Parishad Area'],
      isActive: true,
    }),
  ]);

  console.log('📝 Seeding labeled demo problem reports across Bozra, Ulipur, Kurigram...');
  const demoReportsData = [
    {
      reportId: 'AE-2026-1001',
      title: 'Ulipur-Bozra Connecting Road Deep Potholes & Erosion (উলিপুর-বজরা সংযোগ প্রধান সড়কে তীব্র ভাঙন ও খানাখন্দ)',
      description:
        'A large deep crater and edge erosion near Bozra Bazar junction is severely obstructing transport between Ulipur Upazila and Bozra Union. Rickshaws and goods trucks cannot pass safely, especially during rain.',
      category: 'Road Damage',
      status: 'In Progress',
      priority: 'Urgent',
      area: 'Bozra, Ulipur',
      district: 'Kurigram',
      address: 'Near Bozra Bazar Junction, Ulipur-Bozra Main Road, Bozra, Ulipur, Kurigram',
      location: {
        type: 'Point',
        coordinates: [89.5935, 25.5891], // [lng, lat] exact GPS for Bozra, Ulipur
      },
      images: [
        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60',
      ],
      author: resident1._id,
      authorName: resident1.name,
      assignedDepartment: deptRoads._id,
      internalNotes: 'LGED Ulipur engineer visited the site. Brickwork and paving team mobilized under emergency repair grant.',
      upvotesCount: 41,
      commentsCount: 3,
      followers: [resident1._id, resident2._id, moderator._id],
      isDemo: true,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: resident1._id,
          changedByName: resident1.name,
          changedByRole: 'resident',
          note: 'Report submitted by local Bozra commuter.',
          timestamp: new Date(Date.now() - 4 * 86400000),
        },
        {
          status: 'Under Review',
          changedBy: moderator._id,
          changedByName: moderator.name,
          changedByRole: 'moderator',
          note: 'Verified with Bozra Bazar committee. High priority road hazard.',
          timestamp: new Date(Date.now() - 3 * 86400000),
        },
        {
          status: 'In Progress',
          changedBy: admin._id,
          changedByName: admin.name,
          changedByRole: 'administrator',
          note: 'Assigned to LGED Ulipur. Repair team deployed.',
          timestamp: new Date(Date.now() - 1 * 86400000),
        },
      ],
    },
    {
      reportId: 'AE-2026-1002',
      title: 'Waste Accumulation at Bozra Bazar Haat Shed (বজরা বাজার হাট শেডে বর্জ্যের স্তূপ ও ড্রেনেজ ব্লকেজ)',
      description:
        'Vegetable and fish market refuse accumulates in open heaps beside Bozra Bazar haat shed. Rain causes rotten wastewater to flow into walking paths, causing foul odor and health risks.',
      category: 'Garbage',
      status: 'Accepted',
      priority: 'High',
      area: 'Bozra, Ulipur',
      district: 'Kurigram',
      address: 'Haat Shed West Corner, Bozra Bazar, Bozra, Ulipur, Kurigram',
      location: {
        type: 'Point',
        coordinates: [89.5912, 25.5878],
      },
      images: [
        'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&auto=format&fit=crop&q=60',
      ],
      author: resident2._id,
      authorName: resident2.name,
      assignedDepartment: deptWaste._id,
      internalNotes: 'Bozra Union Parishad clean-up crew assigned. New waste collection concrete enclosure approved.',
      upvotesCount: 33,
      commentsCount: 2,
      followers: [resident2._id, admin._id],
      isDemo: true,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: resident2._id,
          changedByName: resident2.name,
          changedByRole: 'resident',
          note: 'Reported by local business owner in Bozra Bazar.',
          timestamp: new Date(Date.now() - 2 * 86400000),
        },
        {
          status: 'Accepted',
          changedBy: admin._id,
          changedByName: admin.name,
          changedByRole: 'administrator',
          note: 'Union Parishad sanitation worker schedule confirmed.',
          timestamp: new Date(Date.now() - 1 * 86400000),
        },
      ],
    },
    {
      reportId: 'AE-2026-1003',
      title: 'Teesta Embankment Flood Culvert Clogged in Bozra (বজরা তিস্তা নদী তীরবর্তী বাঁধের কালভার্টে ব্লকেজ ও জলাবদ্ধতা)',
      description:
        'The drainage culvert along the Teesta river flood protection embankment in Bozra is blocked by silt and polythene. Low-lying agricultural land is submerging under stagnant water.',
      category: 'Drainage',
      status: 'Submitted',
      priority: 'High',
      area: 'Bozra, Ulipur',
      district: 'Kurigram',
      address: 'Teesta River Embankment Road, Ward 03, Bozra, Ulipur, Kurigram',
      location: {
        type: 'Point',
        coordinates: [89.5960, 25.5920],
      },
      images: [
        'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800&auto=format&fit=crop&q=60',
      ],
      author: resident2._id,
      authorName: resident2.name,
      assignedDepartment: deptWasa._id,
      upvotesCount: 49,
      commentsCount: 4,
      followers: [resident2._id],
      isDemo: true,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: resident2._id,
          changedByName: resident2.name,
          changedByRole: 'resident',
          note: 'Reported with embankment photos.',
          timestamp: new Date(Date.now() - 12 * 3600000),
        },
      ],
    },
    {
      reportId: 'AE-2026-1004',
      title: 'Drinking Water Submersible Pump Pipeline Leak in Bozra School Road (বজরা স্কুল রোডে খাবার পানির পাইপলাইন লিকেজ)',
      description:
        'A main piped drinking water supply connection near Bozra High School has ruptured, wasting safe drinking water and creating muddy puddles around the school entrance.',
      category: 'Water Supply',
      status: 'In Progress',
      priority: 'Urgent',
      area: 'Bozra, Ulipur',
      district: 'Kurigram',
      address: 'Opposite Bozra High School Gate, Bozra, Ulipur, Kurigram',
      location: {
        type: 'Point',
        coordinates: [89.5925, 25.5885],
      },
      images: [
        'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&auto=format&fit=crop&q=60',
      ],
      author: resident1._id,
      authorName: resident1.name,
      assignedDepartment: deptWasa._id,
      internalNotes: 'DPHE Ulipur plumber team dispatched with replacement PVC pipes.',
      upvotesCount: 56,
      commentsCount: 5,
      followers: [resident1._id, moderator._id],
      isDemo: true,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: resident1._id,
          changedByName: resident1.name,
          changedByRole: 'resident',
          note: 'Water pipeline leak reported.',
          timestamp: new Date(Date.now() - 3 * 86400000),
        },
        {
          status: 'Accepted',
          changedBy: moderator._id,
          changedByName: moderator.name,
          changedByRole: 'moderator',
          note: 'School area safety hazard confirmed.',
          timestamp: new Date(Date.now() - 2 * 86400000),
        },
        {
          status: 'In Progress',
          changedBy: admin._id,
          changedByName: admin.name,
          changedByRole: 'administrator',
          note: 'DPHE technician team mobilized.',
          timestamp: new Date(Date.now() - 1 * 86400000),
        },
      ],
    },
    {
      reportId: 'AE-2026-1005',
      title: 'Faulty Streetlights in Bozra Union Parishad Crossing (বজরা ইউনিয়ন পরিষদ চত্বরে অকেজো সৌর ও সড়ক বাতি)',
      description:
        'Three solar and LED public streetlights near Bozra Union Parishad complex and rural dispensary crossroads were dark for over a week, raising night-time security concerns.',
      category: 'Streetlights',
      status: 'Resolved',
      priority: 'Medium',
      area: 'Bozra, Ulipur',
      district: 'Kurigram',
      address: 'Bozra Union Parishad Complex Square, Bozra, Ulipur, Kurigram',
      location: {
        type: 'Point',
        coordinates: [89.5940, 25.5869],
      },
      images: [
        'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=60',
      ],
      author: resident1._id,
      authorName: resident1.name,
      assignedDepartment: deptLighting._id,
      resolutionProof: {
        notes: 'Kurigram Palli Bidyut lineman replaced 3 solar LED light fixtures and restored circuit breaker wiring.',
        images: [
          'https://images.unsplash.com/photo-1517824806704-9040b037703b?w=800&auto=format&fit=crop&q=60',
        ],
        resolvedAt: new Date(Date.now() - 6 * 3600000),
      },
      upvotesCount: 26,
      commentsCount: 2,
      followers: [resident1._id],
      isDemo: true,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: resident1._id,
          changedByName: resident1.name,
          changedByRole: 'resident',
          note: 'Streetlight fault reported by local resident.',
          timestamp: new Date(Date.now() - 5 * 86400000),
        },
        {
          status: 'In Progress',
          changedBy: admin._id,
          changedByName: admin.name,
          changedByRole: 'administrator',
          note: 'Palli Bidyut Ulipur Zonal office ticket created.',
          timestamp: new Date(Date.now() - 2 * 86400000),
        },
        {
          status: 'Resolved',
          changedBy: admin._id,
          changedByName: admin.name,
          changedByRole: 'administrator',
          note: 'All 3 streetlights tested and glowing brightly.',
          timestamp: new Date(Date.now() - 6 * 3600000),
        },
      ],
    },
  ];

  const createdReports = await Report.insertMany(demoReportsData);
  console.log(`✅ Seeded ${createdReports.length} demo reports for Bozra, Ulipur, Kurigram.`);

  console.log('💬 Seeding Bozra, Ulipur demo comments...');
  await Comment.insertMany([
    {
      report: createdReports[0]._id,
      author: resident2._id,
      authorName: resident2.name,
      authorRole: 'resident',
      content: 'উলিপুর থেকে বজরা বাজারে আসার এই রাস্তাটি প্রতিদিন হাজার মানুষ ব্যবহার করে। দ্রুত মেরামত করা খুব জরুরি!',
      isOfficial: false,
      createdAt: new Date(Date.now() - 2 * 86400000),
    },
    {
      report: createdReports[0]._id,
      author: admin._id,
      authorName: admin.name,
      authorRole: 'administrator',
      content: 'সরকারি আপডেট: এলজিইডি উলিপুর থেকে প্রকৌশলী পরিদর্শন করেছেন এবং রাস্তা সংস্কারের কাজ চলমান রয়েছে।',
      isOfficial: true,
      createdAt: new Date(Date.now() - 1 * 86400000),
    },
    {
      report: createdReports[1]._id,
      author: moderator._id,
      authorName: moderator.name,
      authorRole: 'moderator',
      content: 'বজরা বাজার ব্যবসায়ী সমিতি এবং ইউপি পরিচ্ছন্নতাকর্মীদের নিয়ে সম্মিলিতভাবে আবর্জনা পরিষ্কার করা হচ্ছে।',
      isOfficial: true,
      createdAt: new Date(Date.now() - 20 * 3600000),
    },
  ]);

  console.log('👍 Seeding initial votes...');
  await Vote.insertMany([
    { report: createdReports[0]._id, user: resident1._id },
    { report: createdReports[0]._id, user: resident2._id },
    { report: createdReports[1]._id, user: resident2._id },
    { report: createdReports[3]._id, user: resident1._id },
  ]);

  console.log('🔔 Seeding initial notifications for Bozra, Ulipur...');
  await Notification.create({
    recipient: resident1._id,
    type: 'STATUS_CHANGE',
    title: 'Report Status Updated: AE-2026-1005',
    titleBn: 'প্রতিবেদনের অবস্থা পরিবর্তিত হয়েছে: AE-2026-1005',
    message: 'Your streetlight report in Bozra, Ulipur has been marked as Resolved by the administration.',
    messageBn: 'বজরা ইউনিয়ন পরিষদ চত্বরের সড়ক বাতির অভিযোগটি কর্তৃপক্ষ কর্তৃক সফলভাবে সমাধান (Resolved) করা হয়েছে।',
    reportId: 'AE-2026-1005',
    reportObjectId: createdReports[4]._id,
    isRead: false,
  });

  console.log('✨ Bozra, Ulipur, Kurigram demo database seeding complete!');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
