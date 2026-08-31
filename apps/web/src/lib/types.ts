import { Timestamp } from 'firebase/firestore'

export interface UserDoc {
  uid: string
  name: string
  email: string | null
  phone: string | null
  photoURL: string | null
  role: 'renter' | 'owner' | 'both' | 'admin'
  province: string
  district: string
  verified: boolean
  bio?: string
  language?: string
  farmSize?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface EquipmentDoc {
  id: string
  ownerId: string
  ownerName: string
  ownerRating: number
  ownerSince: string
  name: string
  category: string
  type: string
  brand: string
  model: string
  year: number
  hp: number
  hours: number
  fuel: string
  drive: string
  condition: 'Excellent' | 'Good' | 'Fair'
  description: string
  pricePerDay: number
  deposit: number
  surgeRate: number
  province: string
  district: string
  lat?: number
  lng?: number
  photos: string[]
  documents?: { ownership?: string; insurance?: string; serviceRecords?: string }
  gradient: string
  available: boolean
  rating: number
  reviewCount: number
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface BookingDoc {
  id: string
  equipmentId: string
  equipmentName: string
  equipmentGradient: string
  renterId: string
  renterName: string
  ownerId: string
  ownerName: string
  province: string
  district: string
  startDate: Timestamp
  endDate: Timestamp
  days: number
  pricePerDay: number
  totalAmount: number
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface MessageDoc {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  text: string
  createdAt: Timestamp
  read: boolean
}

export interface ReviewDoc {
  id: string
  equipmentId: string
  equipmentName: string
  bookingId: string
  reviewerId: string
  reviewerName: string
  ownerId: string
  rating: number
  comment: string
  createdAt: Timestamp
}

export interface NotificationDoc {
  id: string
  userId: string
  type:
    | 'booking_request'
    | 'booking_confirmed'
    | 'booking_declined'
    | 'booking_completed'
    | 'message'
    | 'system'
  title: string
  body: string
  link?: string
  read: boolean
  createdAt: Timestamp
}

export interface ConversationDoc {
  id: string
  participants: string[]
  participantNames: Record<string, string>
  equipmentId?: string
  equipmentName?: string
  lastMessage: string
  lastMessageAt: Timestamp
  unreadCount: Record<string, number>
}
