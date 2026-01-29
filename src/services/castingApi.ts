// Base API Configuration
const BASE_API = 'https://ph765o4yie.execute-api.ap-south-1.amazonaws.com';

// Casting Jobs Interfaces
export interface Recruiter {
  name: string;
  productionHouse: string;
  url: string;
}

export interface JobRequirement {
  gender: string;
  minAge: number;
  maxAge: number;
}

export interface CastingJob {
  jobId: string;
  userId: string;
  jobTitle: string;
  jobDescription: string;
  jobCategory: string;
  jobType: string;
  jobLocation: string[];
  tags: string[];
  view: number;
  verified: boolean;
  isExpired: boolean;
  isCollab: boolean;
  isWishlisted: boolean;
  imageUrl: string;
  expiryDate: string;
  applicationStatus: number;
  appliedBy: any[];
  recruiter: Recruiter[];
  requirements: JobRequirement[];
  documents: any[];
  createdAt: string;
  updatedAt: string;
}

export interface CastingJobsResponse {
  success: boolean;
  message: string;
  items?: CastingJob[];
  item?: CastingJob;
}

export interface DeleteCastingJobResponse {
  success: boolean;
  message: string;
  deletedJobId: string;
}

export const createCastingJob = async (
  jobData: {
    userId: string;
    jobTitle: string;
    jobDescription: string;
    jobCategory: string;
    jobType: string;
    jobLocation: string[];
    tags: string[];
    imageUrl: string;
    expiryDate: string;
    isCollab: boolean;
    recruiter: Recruiter[];
    requirements: JobRequirement[];
  }
): Promise<CastingJob> => {
  try {
    console.log('Creating casting job with data:', jobData);
    const response = await fetch(
      `${BASE_API}/casting`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
      }
    );
    console.log('Response from API:', response);
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: CastingJobsResponse = await response.json();
    console.log('Created casting job:', data);
    if (data.success && data.item) {
      return data.item;
    } else {
      throw new Error(data.message || 'Failed to create casting job');
    }
  } catch (error) {
    console.error('Error creating casting job:', error);
    throw error;
  }
};

export const fetchCastingJobs = async (): Promise<CastingJob[]> => {
  try {
    const response = await fetch(
      `${BASE_API}/casting`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: CastingJobsResponse = await response.json();
    console.log('Fetched casting jobs:', data);
    if (data.success && data.items) {
      return data.items;
    } else {
      throw new Error(data.message || 'Failed to fetch casting jobs');
    }
  } catch (error) {
    console.error('Error fetching casting jobs:', error);
    throw error;
  }
};

export const deleteCastingJob = async (jobId: string): Promise<DeleteCastingJobResponse> => {
  try {
    const response = await fetch(
      `${BASE_API}/casting/${jobId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: DeleteCastingJobResponse = await response.json();
    console.log('Deleted casting job:', data);

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete casting job');
    }
  } catch (error) {
    console.error('Error deleting casting job:', error);
    throw error;
  }
};
