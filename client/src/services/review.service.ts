import { apiRequest } from './api';
import type { AuthorizedFetcher } from './dashboard.service';
import type {
  ChargerReviewsData,
  CreateReviewPayload,
  HostReviewsData,
  MyReview,
  UpdateReviewPayload,
} from '../types/review';

interface ChargerReviewsResponse {
  success: true;
  data: ChargerReviewsData;
}

interface HostReviewsResponse {
  success: true;
  data: HostReviewsData;
}

interface MyReviewsResponse {
  success: true;
  data: {
    reviews: MyReview[];
  };
}

interface SingleReviewResponse {
  success: true;
  data: {
    review: MyReview;
  };
}

export async function fetchPublicChargerReviews(
  chargerId: string
): Promise<ChargerReviewsData> {
  const res = await apiRequest<ChargerReviewsResponse>(
    `/reviews/charger/${chargerId}`,
    { method: 'GET' }
  );
  return res.data;
}

export async function fetchPublicHostReviews(
  hostId: string
): Promise<HostReviewsData> {
  const res = await apiRequest<HostReviewsResponse>(
    `/reviews/host/${hostId}`,
    { method: 'GET' }
  );
  return res.data;
}

export async function fetchMyReviews(
  authorizedRequest: AuthorizedFetcher
): Promise<MyReview[]> {
  const res = await authorizedRequest<MyReviewsResponse>('/reviews/my', {
    method: 'GET',
  });
  return res.data.reviews;
}

export async function createReviewRequest(
  authorizedRequest: AuthorizedFetcher,
  payload: CreateReviewPayload
): Promise<MyReview> {
  const res = await authorizedRequest<SingleReviewResponse>('/reviews', {
    method: 'POST',
    body: payload,
  });
  return res.data.review;
}

export async function updateReviewRequest(
  authorizedRequest: AuthorizedFetcher,
  reviewId: string,
  payload: UpdateReviewPayload
): Promise<MyReview> {
  const res = await authorizedRequest<SingleReviewResponse>(
    `/reviews/${reviewId}`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
  return res.data.review;
}

export async function deleteReviewRequest(
  authorizedRequest: AuthorizedFetcher,
  reviewId: string
): Promise<void> {
  await authorizedRequest<{ success: true; message: string }>(
    `/reviews/${reviewId}`,
    { method: 'DELETE' }
  );
}
