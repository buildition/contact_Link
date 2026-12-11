
import {
  postContactApi,
  type ApiResponse,
} from "./contactApi";

export type ExpertPerson = {
  name: string;
  profession: string;
  contact?: string;
};

export type ExpertListResponse = ApiResponse & {
  contacts?: string[];
};

export type ExpertPeopleResponse = ApiResponse & {
  people?: ExpertPerson[];
};

export type ExpertCountResponse = ApiResponse & {
  count?: number;
};

/**
 * Get expert count
 */
export async function fetchExpertCount(
  apiUrl: string,
  expertContact: string
): Promise<ExpertCountResponse> {
  return postContactApi<ExpertCountResponse>(apiUrl, {
    action: "getExpertCount",
    expertContact,
  });
}

/**
 * Get logged-in user's Expert List
 */
export async function fetchExpertList(
  apiUrl: string,
  userContact: string
): Promise<ExpertListResponse> {
  return postContactApi<ExpertListResponse>(apiUrl, {
    action: "getExpertList",
    addedBy: userContact,
  });
}

/**
 * Get people who added a particular expert
 */
export async function fetchExpertAddedPeople(
  apiUrl: string,
  expertContact: string
): Promise<ExpertPeopleResponse> {
  return postContactApi<ExpertPeopleResponse>(apiUrl, {
    action: "getExpertAddedPeople",
    expertContact,
  });
}

/**
 * Add expert to logged-in user's Expert List
 */
export async function addExpert(
  apiUrl: string,
  userContact: string,
  expertContact: string
): Promise<ApiResponse> {
  return postContactApi<ApiResponse>(apiUrl, {
    action: "addToExpertList",
    addedBy: userContact,
    expertContact,
  });
}

/**
 * Remove expert from logged-in user's Expert List
 */
export async function removeExpert(
  apiUrl: string,
  userContact: string,
  expertContact: string
): Promise<ApiResponse> {
  return postContactApi<ApiResponse>(apiUrl, {
    action: "removeFromExpertList",
    addedBy: userContact,
    expertContact,
  });
}
