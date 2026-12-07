import { Report, ReportCategory } from '../models/Report';

// Calculate Haversine distance in meters between two lat/lng pairs
function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface DuplicateCheckResult {
  hasPotentialDuplicates: boolean;
  duplicates: Array<{
    _id: string;
    reportId: string;
    title: string;
    category: string;
    area: string;
    address: string;
    status: string;
    distanceMeters?: number;
    matchReason: string;
  }>;
}

export async function checkPotentialDuplicates(params: {
  category: ReportCategory;
  title: string;
  area: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<DuplicateCheckResult> {
  const { category, title, area, latitude, longitude } = params;

  // Search active reports (not resolved or rejected)
  const query: any = {
    category,
    status: { $in: ['Submitted', 'Under Review', 'Accepted', 'In Progress'] },
  };

  const candidates = await Report.find(query).limit(50).lean();
  const duplicates: DuplicateCheckResult['duplicates'] = [];

  const titleWords = title
    .toLowerCase()
    .replace(/[^\w\s\u0980-\u09FF]/g, '')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  for (const report of candidates) {
    let matched = false;
    let matchReason = '';
    let distance: number | undefined;

    // 1. Proximity check if both have coordinates (within 250 meters)
    if (
      latitude != null &&
      longitude != null &&
      report.location &&
      Array.isArray(report.location.coordinates) &&
      report.location.coordinates.length === 2
    ) {
      const repLng = report.location.coordinates[0];
      const repLat = report.location.coordinates[1];
      const dist = haversineDistanceMeters(latitude, longitude, repLat, repLng);
      if (dist <= 250) {
        matched = true;
        distance = Math.round(dist);
        matchReason = `Nearby active issue in same category (${distance} meters away)`;
      }
    }

    // 2. Area & title keywords match
    if (!matched && area && report.area.toLowerCase().includes(area.toLowerCase())) {
      const otherWords = report.title
        .toLowerCase()
        .replace(/[^\w\s\u0980-\u09FF]/g, '')
        .split(/\s+/)
        .filter((w) => w.length >= 3);

      const intersection = titleWords.filter((w) => otherWords.includes(w));
      if (intersection.length >= 2 || (titleWords.length === 1 && intersection.length === 1)) {
        matched = true;
        matchReason = `Similar title keywords in same area (${intersection.join(', ')})`;
      }
    }

    if (matched) {
      duplicates.push({
        _id: report._id.toString(),
        reportId: report.reportId,
        title: report.title,
        category: report.category,
        area: report.area,
        address: report.address,
        status: report.status,
        distanceMeters: distance,
        matchReason,
      });
    }

    if (duplicates.length >= 5) break;
  }

  return {
    hasPotentialDuplicates: duplicates.length > 0,
    duplicates,
  };
}
