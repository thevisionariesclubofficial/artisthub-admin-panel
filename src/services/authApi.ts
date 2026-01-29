export interface User {
  userId: string;
  email: null | string;
  phoneNumber: string;
  name: string;
  emailVerified: boolean;
  phoneNumberVerified: boolean;
  status: string;
  createdAt: number;
  updatedAt: number;
  mfaOptions: any[];
  enabled: boolean;
  attributes: {
    phone_number: string;
    phone_number_verified: string;
    name: string;
    sub: string;
  };
}

export interface AuthUsersResponse {
  success: boolean;
  data: {
    users: User[];
    count: number;
    paginationToken: null | string;
    totalRecords: number;
  };
  message: string;
}

export interface AdminConfirmResponse {
  success: boolean;
  message: string;
  confirmedUser: string;
}

export interface UserDetails {
  userId: string;
  username: string;
  email: string;
  aboutMe: string;
  createdAt: string;
  updatedAt: string;
  basicDetails: {
    firstName: string;
    lastName: string;
    fullName: string;
    gender: string;
    birthDate: string;
    age: number;
    city: string;
    avatarUrl: string;
    category: string[];
  };
  contactDetails: {
    email: string;
    phone: string;
    instagram: string;
    facebook: string;
    twitter: string;
    youtube: string;
  };
  physicalStats: {
    height: string;
    weight: string;
    chest: string;
    waist: string;
    hips: string;
    bust: string;
    biceps: string;
    hairType: string;
    hairLength: string;
  };
  skills: {
    languages: string[];
    expertise: string[];
    hobbies: string[];
  };
  subscription: {
    activePlan: string;
    status: string;
    startDate: string;
    renewalDate: string | null;
  };
  currentPlan: string;
  privacy: string;
  portfolio: any[];
  workExperience: any[];
  connections: any[];
  requestSent: any[];
  requestReceived: any[];
  appliedJobs: any[];
  device_tokens: any[];
  view: number;
  tokens: {
    IdToken: string;
    AccessToken: string;
    RefreshToken: string;
  };
}

export interface UserDetailsResponse {
  success: boolean;
  user: UserDetails;
}

// Base API Configuration
const BASE_API = 'https://ph765o4yie.execute-api.ap-south-1.amazonaws.com';
const AUTHENTICATION_TOKEN = "eyJraWQiOiJlRkdnUWhBR3pwcVVCNXp3VlFSbGlxTUdkRUVKVnhRZnZcL2tTTFV1VUdMTT0iLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJjMWQzMWQ1YS1iMDIxLTcwMTAtMDBkMy04NGZhOWU4M2UwZjIiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAuYXAtc291dGgtMS5hbWF6b25hd3MuY29tXC9hcC1zb3V0aC0xXzhJSnMzY1hyeCIsImNsaWVudF9pZCI6IjJlbXFucHRkMjMxY2QydWQ2YzdjdnY5dHFyIiwib3JpZ2luX2p0aSI6ImZlZWE5YzFlLTFiNzktNDhhZC1iZWI5LWI5ZWE1NDAzMWEzNyIsImV2ZW50X2lkIjoiMGY3MTFmYzktYjliNC00ZGZhLWI0OWEtNmZlMWNlM2RjZmZkIiwidG9rZW5fdXNlIjoiYWNjZXNzIiwic2NvcGUiOiJhd3MuY29nbml0by5zaWduaW4udXNlci5hZG1pbiIsImF1dGhfdGltZSI6MTc2OTY4MzQ3MiwiZXhwIjoxNzY5Njg3MDcyLCJpYXQiOjE3Njk2ODM0NzIsImp0aSI6IjFjZjIxMzc3LWVkZGMtNGIyYS04NDE3LTAxZjY2ZTE1Y2Y2OSIsInVzZXJuYW1lIjoiYzFkMzFkNWEtYjAyMS03MDEwLTAwZDMtODRmYTllODNlMGYyIn0.PO9_PsrNBP6t2DKIDKuOnY5YZYT1mmK8MLIgC5dnGhM02GV4vd-Ei-vmT5LYa0t87tRcNPr4EU-InrqweiBESBt9epaeXUu9ihU2lESbpoYQdfTC2BRxmlgSkLjoB-Ov1fJLPCsCkQKhvwjr_OBJ4ke9_217M8CCBJRyFMOi_F8tCOdPOeaalf7b6OoSyL_UjkEsxfREeYxdoAVcCmDtF6_Ap2iIvD9vMde6hl1S5KVYbPVwOnuNYnx848QlZpmV2DyZz2OpER8zrm2-euGEwAti-NP0I4_UpXVncBPpJ_0VCbAPIiHUtW9HKYFrH4lJslHuiYwsPSrvSaLmnav73w";

const API_ENDPOINT = `${BASE_API}/auth/users`;
const ADMIN_CONFIRM_ENDPOINT = `${BASE_API}/auth/admin-confirm`;

export const fetchAuthUsers = async (
  phoneNumber: string,
  password: string
): Promise<User[]> => {
  try {
    const response = await fetch(`${API_ENDPOINT}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: AuthUsersResponse = await response.json();

    if (data.success) {
      return data.data.users;
    } else {
      throw new Error(data.message || 'Failed to fetch users');
    }
  } catch (error) {
    console.error('Error fetching auth users:', error);
    throw error;
  }
};

export const adminConfirmUser = async (
  phoneNumber?: string,
  email?: string
): Promise<AdminConfirmResponse> => {
  if (!phoneNumber && !email) {
    throw new Error('Either phoneNumber or email must be provided');
  }

  try {
    const payload: Record<string, string> = {};
    if (phoneNumber) payload.phone_number = phoneNumber;
    if (email) payload.email = email;

    const response = await fetch(ADMIN_CONFIRM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: AdminConfirmResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to confirm user');
    }
  } catch (error) {
    console.error('Error confirming user:', error);
    throw error;
  }
};

export const fetchUserDetails = async (
  userId: string,
  token: string = AUTHENTICATION_TOKEN
): Promise<UserDetails> => {
  try {
    const response = await fetch(
      `${BASE_API}/users/${userId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: UserDetailsResponse = await response.json();

    if (data.success) {
      return data.user;
    } else {
      throw new Error('Failed to fetch user details');
    }
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw error;
  }
};

export interface DeleteCognitoUserResponse {
  success: boolean;
  message: string;
  username: string;
}

export interface DeleteDatabaseUserResponse {
  success: boolean;
  message: string;
  deletedUserId: string;
}

export const deleteCognitoUser = async (userId: string): Promise<DeleteCognitoUserResponse> => {
  try {
    const response = await fetch(
      `${BASE_API}/auth/users/${userId}`,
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

    const data: DeleteCognitoUserResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete user from Cognito');
    }
  } catch (error) {
    console.error('Error deleting user from Cognito:', error);
    throw error;
  }
};

export const deleteDatabaseUser = async (
  userId: string,
  token: string = AUTHENTICATION_TOKEN
): Promise<DeleteDatabaseUserResponse> => {
  try {
    const response = await fetch(
      `${BASE_API}/users/${userId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: DeleteDatabaseUserResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete user from database');
    }
  } catch (error) {
    console.error('Error deleting user from database:', error);
    throw error;
  }
};

export interface SignUpResponse {
  success: boolean;
  message: string;
  userId: string;
  userConfirmed: boolean;
}

export interface ConfirmEmailResponse {
  success: boolean;
  message: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  tokens: {
    accessToken: string;
    idToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export const signUpUser = async (
  password: string,
  name: string,
  email?: string,
  phoneNumber?: string
): Promise<SignUpResponse> => {
  if (!email && !phoneNumber) {
    throw new Error('Either email or phone_number must be provided');
  }
  if (!password || !name) {
    throw new Error('Password and name are required');
  }

  try {
    const payload: Record<string, string> = {
      password,
      name,
    };
    if (email) payload.email = email;
    if (phoneNumber) payload.phone_number = phoneNumber;

    const response = await fetch(
      `${BASE_API}/auth/signup`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: SignUpResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to sign up user');
    }
  } catch (error) {
    console.error('Error signing up user:', error);
    throw error;
  }
};

export const confirmEmail = async (
  email: string,
  confirmationCode: string
): Promise<ConfirmEmailResponse> => {
  try {
    const payload = {
      email,
      confirmationCode,
    };

    const response = await fetch(
      `${BASE_API}/auth/confirm`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: ConfirmEmailResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to confirm email');
    }
  } catch (error) {
    console.error('Error confirming email:', error);
    throw error;
  }
};

export const signIn = async (
  phoneNumber: string,
  password: string
): Promise<LoginResponse> => {
  try {
    const payload = {
      phone_number: phoneNumber,
      password,
    };

    const response = await fetch(
      `${BASE_API}/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: LoginResponse = await response.json();

    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to sign in');
    }
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
};
