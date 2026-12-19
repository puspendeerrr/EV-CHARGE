export interface RatingDistribution {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  distribution: RatingDistribution;
}

export interface PublicReview {
  id: string;
  bookingId: string;
  chargerId: string | null;
  chargerTitle: string;
  hostId: string;
  rating: number;
  comment: string | null;
  reviewerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyReview {
  id: string;
  bookingId: string;
  bookingNumber: string;
  bookingDate: string;
  chargerId: string | null;
  chargerTitle: string;
  hostId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChargerReviewsData {
  chargerId: string;
  summary: RatingSummary;
  reviews: PublicReview[];
}

export interface HostReviewsData {
  hostId: string;
  hostName: string;
  summary: RatingSummary;
  reviews: PublicReview[];
}

export interface CreateReviewPayload {
  bookingId: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string | null;
}
