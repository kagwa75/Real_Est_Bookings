export type BookingStatus = "pending" | "confirmed" | "in_progress" | "cancelled";

export interface BookingData {
  propertyId: string;
  userId: string;
  agentId: string;
  price: number;
  status: BookingStatus;
  startDate: string; // ISO string format
  endDate: string;  
  propertyName: string;
  image: string;
  agentEmail: string;
  cancelledAt:string; // ISO string format
  // Add any additional fields you need
}

export interface BookingDocument extends BookingData {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  // Other Appwrite document fields
}