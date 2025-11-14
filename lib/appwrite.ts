import { Client, Account, Storage, Avatars, Databases, OAuthProvider, Query,ID, Functions } from 'react-native-appwrite';
import * as Linking from 'expo-linking';
import { openAuthSessionAsync } from 'expo-web-browser';
import { BookingData, BookingStatus } from './booking';
import Property from '@/app/(root)/properties/[id]';

// Appwrite Configuration
export const appwriteConfig = {
  endpoint: "https://cloud.appwrite.io/v1",
  platform: "com.estate.hub",
  projectId: "67815642002bf427738b",
  storageId: "6749f3100023a9a6f7ac",
  databaseId: "678924720018f79a2dfe",
  agentCollectionId: "678924cd00151cbde3c1",
  galleryCollectionId: "6789260d00109f328246",
  reviewsCollectionId: "678926a30037613a2fe8",
  propertiesCollectionId: "678927dd0014c2e1050b",
  BOOKINGS_COLLECTION_ID: "686cea6600237c717d6c",
  Conversation_Collection: "687256eb000b36568ca0",
  Messages_Collection: "68725a1a00066e18bff7",
  notifyAgent:"6872946a0032fa7a3461",
  LikesCollection: "687437b9002ddbdcc5c9"
};

export const client = new Client();

client
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId)
  .setPlatform(appwriteConfig.platform);

export const account = new Account(client);
export const storage = new Storage(client);
export const avatars = new Avatars(client);
export const databases = new Databases(client);

export async function login() {
  try {
    const redirectURI = "myapp://";
    const response = await account.createOAuth2Token(OAuthProvider.Google, redirectURI);
    console.log('Redirect URI:', redirectURI);
    if (!response) {
      throw new Error('Failed to initiate login');
    }

    const browserResult = await openAuthSessionAsync(response.toString(), redirectURI);

    if (browserResult.type !== 'success') {
      throw new Error('Failed to complete login');
    }

    const url = new URL(browserResult.url);
    const secret = url.searchParams.get('secret');
    const userId = url.searchParams.get('userId');

    if (!secret || !userId) {
      throw new Error('Invalid login response');
    }

    const session = await account.createSession(userId, secret);

    if (!session) {
      throw new Error('Failed to create a session');
    }

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export async function logOut() {
  try {
    await account.deleteSession('current');
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export async function getUser() {
    try {
        const response = await account.get();
        if(response.$id) {
            const userAvatar = avatars.getInitials(response.name);

            return {
                ...response,
                avatar: userAvatar.toString()
            }
        }
    } catch (error) {
        console.log(error);
    }
}

export async function getLatestProperties () {
  try {
    const result= await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.propertiesCollectionId,
      [Query.orderAsc('$createdAt'), Query.limit(5)]
    )
    return result.documents;
    
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function getProperties ({filter, query, limit}: {
  filter: string;
  query:string;
  limit?: number;
}) {
  try {
    const buildQuery = [Query.orderDesc('$createdAt')];

    if (filter && filter != 'All') {
buildQuery.push(Query.equal('type',filter))
    }

    if(query) {
      buildQuery.push(Query.or([Query.search('name', query),
        Query.search('address', query),
        Query.search('type', query)
      ]))
    }

    if (limit) buildQuery.push(Query.limit(limit))

      const result= await databases.listDocuments(
        appwriteConfig.databaseId,
        appwriteConfig.propertiesCollectionId,
        buildQuery,
      )
      return result.documents;
  } catch (error) {
    console.log(error);
    return [];
  }

}

export async function propertyDetails({id} : {id:string}) {
   try {

   
  const result = await databases.getDocument(
    appwriteConfig.databaseId,
    appwriteConfig.propertiesCollectionId,
    id,
    
  );
return result;
} catch(error) {
console.log(error);
  }

}

export const createBooking = async (bookingData:BookingData) => {
  try {
    const booking = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.BOOKINGS_COLLECTION_ID,
      ID.unique(),
      bookingData
    );
    return booking;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
// Get user bookings
export const getUserBookings = async (userId: string) => {
  try {
    if (!userId) throw new Error("User ID is required");
    const bookings = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.BOOKINGS_COLLECTION_ID,
      [Query.equal("userId", userId)]
    );
    return bookings.documents;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// Get property bookings
export const getPropertyBookings = async (propertyId: any) => {
  try {
    const bookings = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.BOOKINGS_COLLECTION_ID,
      [Query.equal("propertyId", propertyId)]
    );
    return bookings.documents;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const cancelBooking = async (bookingId: string): Promise<void> => {
  try {
    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.BOOKINGS_COLLECTION_ID,
      bookingId,
      { 
        status: "cancelled" as BookingStatus,
        cancelledAt: new Date().toISOString() // Optional: track cancellation time
      }
    );
  } catch (error: unknown) {
    let errorMessage = "Failed to cancel booking";
    
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }
    
    throw new Error(errorMessage);
  }
};
export const proceedBooking = async ({bookingId,userId,agentId,propertyId,message}:
   {bookingId: string,userId: string,agentId:string,propertyId: string,message: string}) => {

    try {
      const conversation = await databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.Conversation_Collection,
        ID.unique(),
        {
          bookingId,
        userId,
        agentId,
        propertyId,
        lastMessage: message,
        lastMessageAt: new Date().toISOString(),
        status: "in_progress" 
        }
      )

      await databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.Messages_Collection,
        ID.unique(),
        {
          conversationId: conversation.$id,
          senderId: userId,
          content: message,
          read: false
        }
      )
      // Optionally update the booking status
    await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.BOOKINGS_COLLECTION_ID, // your bookings collection ID
      bookingId,
      {
        status: "in_progress"
      }
    );

   
     
    

    return conversation;
    } catch (error: any) {
     throw new Error(error.message) 
    }
}

export const likeProperty = async (userId: string,PropertyId: string) => {
  try {
    const likes = databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.LikesCollection,
      ID.unique(),
      {
        userId,
        PropertyId
      }
    );
    return likes;
  } catch (error: any) {
    throw new Error(error.message);
  }
}
export const unlikeProperty = async (userId: string, PropertyId: string) => {
  try {
    // First find the like document to get its ID
    const { documents } = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.LikesCollection,
      [
        Query.equal("userId", userId),
        Query.equal("PropertyId", PropertyId)
      ]
    );

    if (documents.length === 0) {
      throw new Error("Like not found");
    }

    const likeId = documents[0].$id;
    await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.LikesCollection,
      likeId
    );
    
    return true;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
export const checkIfLiked = async (userId: string, PropertyId: string) => {
 try {
 const { documents } = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.LikesCollection,
      [
        Query.equal("userId", userId),
        Query.equal("PropertyId", PropertyId)
      ]
    );
    
    return documents.length > 0;
 } catch (error: any) {
  throw new Error(error.message);
 }
};
export const sendMessage = async (conversationId: string,senderId: string,content: any,) => {
  try {
    await databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.Messages_Collection,
        ID.unique(),
        {
          conversationId,
          senderId,
          content,
          read: false
        }
      )
  } catch (error: any) {
    throw new Error(error.message);
  }
}