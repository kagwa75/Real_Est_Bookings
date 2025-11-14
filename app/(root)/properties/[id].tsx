import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useAppwrite } from "@/lib/useAppwrite";
import { propertyDetails, createBooking, getPropertyBookings, sendMessage } from "@/lib/appwrite";
import { SafeAreaView } from "react-native-safe-area-context";
import images from "@/constants/images";
import { likeProperty, unlikeProperty, checkIfLiked } from "@/lib/appwrite";
import icons from "@/constants/icons";
import { BookingData } from "@/lib/booking";
import { useGlobalContext } from "@/lib/GlobalProvider";

const Property = () => {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useGlobalContext();
  const windowHeight = Dimensions.get("window").height;
  const [loading, setLoading] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
const [likeLoading, setLikeLoading] = useState(false);

  const { data: property } = useAppwrite({
    fn: propertyDetails,
    params: {
      id: id!,
    },
  });

  useEffect(() => {
    const fetchBookings = async () => {
      if (user && id) {
        try {
          const userBookings = await getPropertyBookings(id);
          console.log("propertyId:",userBookings);
          setBookings(userBookings);
          // Check if current user has already booked this property
          const userHasBooked = userBookings.some(
            (booking) => booking.userId === user.$id && booking.propertyId === id
          );
          setIsBooked(userHasBooked);
        } catch (error) {
          console.error("Error fetching bookings:", error);
        }
      }
    };

    fetchBookings();
  }, [user, id]);


useEffect(() => {
  const checkLikedStatus = async () => {
    if (user && id) {
      try {
        const liked = await checkIfLiked(user.$id, id);
        setIsLiked(liked);
      } catch (error) {
        console.error("Error checking like status:", error);
      }
    }
  };

  checkLikedStatus();
}, [user, id]);

  const facilities = [
    { id: "1", icon: icons.carPark, label: "Car Parking" },
    { id: "2", icon: icons.swim, label: "Swimming" },
    { id: "3", icon: icons.dumbell, label: "Gym" },
    { id: "4", icon: icons.cutlery, label: "Restaurant" },
    { id: "5", icon: icons.wifi, label: "Wi-Fi" },
    { id: "6", icon: icons.dog, label: "Pet Center" },
    { id: "7", icon: icons.run, label: "Sports" },
    { id: "8", icon: icons.laundry, label: "Laundry" },
  ];

  const handleBooking = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to book this property");
      router.push("/sign-in");
      return;
    }

    if (!property) return;

    if (isBooked) {
      Alert.alert("Already Booked", "You have already booked this property");
      return;
    }

    setLoading(true);
    try {
      const bookingData: BookingData = {
        propertyName: property?.name,
        propertyId: property?.$id,
        userId: user.$id,
        agentId: property?.agents?.$id,
        price: property?.price,
        status: "pending",
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        image: property?.image,
        agentEmail: property?.agents?.email,
        cancelledAt:new Date().toISOString(),
      };

      await createBooking(bookingData);
      setIsBooked(true);
      
      Alert.alert(
        "Booking Successful", 
        `Your booking for ${property.name} has been initiated!`,
        [
          { text: "View Bookings", onPress: () => router.push("/bookings") },
          { text: "OK", onPress: () => {} }
        ]
      );
    } catch (error: any) {
      Alert.alert("Booking Failed", error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
  if (!user) {
    Alert.alert("Login Required", "Please login to like this property");
    router.push("/sign-in");
    return;
  }

  if (!id) return;

  setLikeLoading(true);
  try {
    if (isLiked) {
      await unlikeProperty(user.$id, id);
      setIsLiked(false);
    } else {
      await likeProperty(user.$id, id);
      setIsLiked(true);
    }
  } catch (error: any) {
    Alert.alert("Error", error.message || "Failed to update like status");
  } finally {
    setLikeLoading(false);
  }
};
  /*const handleSend = async () => {
    if(!user) {
      Alert.alert("login required!!!");
      return;
    }

    Alert.prompt(
      `Tell the ${property?.agents.name} something😊`,
      [
        {
        text: "cancel",
        style: "cancel",
        },
      {
        text: "Yes",
        onPress: (message:string) => {
          sendMessage(conversationId: property?.$id,
            senderId:user?.$id,
            content:message
          )
        }
      },
    ]
    )
  }*/
 const handleChat = async () => {
  if (!property?.agents?.email) return;
 const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
const confirm = isValidEmail(property?.agents?.email);
if (!confirm) {
  Alert.alert("the email format is incorrect 😏");
  return;
}
  try {
    const mailtoUrl = `mailto:${property.agents.email}?subject=Regarding ${property.name}&body=Hello ${property.agents.name},\n\nI'm interested in your property at ${property.address}.`;
    await Linking.openURL(mailtoUrl);
  } catch (error) {
    Alert.alert("Error", "Could not open email client");
  }
};
const handleCall = async () => {
  if (!property?.agents?.phone) {
    Alert.alert("No Phone Number", "This agent hasn't provided a phone number");
    return;
  }

  try {
    const phoneUrl = `tel:${property.agents.phone}`;
    await Linking.openURL(phoneUrl);
  } catch (error) {
    Alert.alert("Error", "Could not make phone call");
  }
};
  return (
    <SafeAreaView className="bg-white flex-1">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Property Image Header */}
        <View className="relative w-full" style={{ height: windowHeight / 2.5 }}>
          <Image
            source={{ uri: property?.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
          
          <Image
            source={images.whiteGradient}
            className="absolute top-0 w-full h-32 z-40"
            resizeMode="stretch"
          />

          {/* Back Button and Actions */}
          <View className="absolute top-14 left-5 right-5 z-50 flex-row justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="bg-white/90 size-10 rounded-full items-center justify-center"
            >
              <Image source={icons.backArrow} className="size-5" />
            </TouchableOpacity>
            
            <View className="flex-row gap-4">
              <TouchableOpacity disabled={likeLoading} onPress={handleLike} className="bg-white/90 size-10 rounded-full items-center justify-center">
                 {likeLoading ? (
    <ActivityIndicator size="small" color={isLiked ? "red" : "gray"} />
  ) : (
    <Image 
      source={icons.heart} 
      className="size-5" 
      tintColor={isLiked ? "red" : "gray"}
    />
  )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleSend} className="bg-white/90 size-10 rounded-full items-center justify-center">
                <Image source={icons.send} className="size-5" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Property Details */}
        <View className="px-5 pt-5">
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <Text className="font-rubik-bold text-2xl text-gray-900">
                {property?.name}
              </Text>
              <Text className="font-rubik-medium text-primary-500 text-lg mt-1">
                {property?.type}
              </Text>
            </View>
            
            <View className="flex-row items-center bg-primary-100 px-3 py-1 rounded-full">
              <Image source={icons.star} className="size-4 mr-1" />
              <Text className="font-rubik-medium text-gray-900">
                {property?.ratings} ({property?.review?.length})
              </Text>
            </View>
          </View>

          {/* Property Features */}
          <View className="flex-row justify-between mt-6">
            <View className="items-center">
              <View className="bg-primary-100 p-3 rounded-full mb-1">
                <Image source={icons.bed} className="size-5" />
              </View>
              <Text className="font-rubik-medium text-gray-700">
                {property?.bedrooms} Beds
              </Text>
            </View>
            
            <View className="items-center">
              <View className="bg-primary-100 p-3 rounded-full mb-1">
                <Image source={icons.bath} className="size-5" />
              </View>
              <Text className="font-rubik-medium text-gray-700">
                {property?.bathrooms} Bath
              </Text>
            </View>
            
            <View className="items-center">
              <View className="bg-primary-100 p-3 rounded-full mb-1">
                <Image source={icons.area} className="size-5" />
              </View>
              <Text className="font-rubik-medium text-gray-700">
                {property?.area} sqft
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View className="border-b border-gray-200 my-6" />

          {/* Agent Section */}
          <View>
            <Text className="font-rubik-bold text-xl text-gray-900 mb-4">
              Agent
            </Text>
            
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Image
                  source={{ uri: property?.agents?.avatar }}
                  className="size-14 rounded-full mr-3"
                />
                <View>
                  <Text className="font-rubik-bold text-gray-900">
                    {property?.agents.name}
                  </Text>
                  <Text className="font-rubik-medium text-gray-500">
                    {property?.agents.email}
                  </Text>
                </View>
              </View>
              
              <View className="flex-row gap-3">
                <TouchableOpacity onPress={handleChat}  className="bg-primary-100 p-2 rounded-full">
                  <Image source={icons.chat} className="size-5" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleCall} className="bg-primary-100 p-2 rounded-full">
                  <Image source={icons.phone} className="size-5" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View className="border-b border-gray-200 my-6" />

          {/* Description */}
          <View>
            <Text className="font-rubik-bold text-xl text-gray-900 mb-3">
              Overview
            </Text>
            <Text className="font-rubik-regular text-gray-700 leading-6">
              {property?.description}
            </Text>
          </View>

          {/* Divider */}
          <View className="border-b border-gray-200 my-6" />

          {/* Facilities */}
          <View>
            <Text className="font-rubik-bold text-xl text-gray-900 mb-4">
              Facilities
            </Text>
            
            <View className="flex-row flex-wrap justify-between">
              {facilities.map((item) => (
                <View key={item.id} className="w-1/4 items-center mb-6">
                  <View className="bg-primary-100 p-4 rounded-full mb-2">
                    <Image source={item.icon} className="size-5" />
                  </View>
                  <Text className="font-rubik-medium text-gray-700 text-center text-xs">
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Gallery */}
          {property?.gallery?.length > 0 && (
            <>
              <View className="border-b border-gray-200 my-6" />
              
              <View>
                <Text className="font-rubik-bold text-xl text-gray-900 mb-4">
                  Gallery
                </Text>
                
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 20 }}
                >
                  {property?.gallery.map((item: { $id: React.Key | null | undefined; image: any; }) => (
                    <Image
                      key={item.$id}
                      source={{ uri: item.image }}
                      className="size-40 rounded-xl mr-4"
                    />
                  ))}
                </ScrollView>
              </View>
            </>
          )}

          {/* Location */}
          <View className="border-b border-gray-200 my-6" />
          
          <View>
            <Text className="font-rubik-bold text-xl text-gray-900 mb-4">
              Location
            </Text>
            
            <View className="flex-row items-start mb-4">
              <Image source={icons.location} className="size-5 mt-1 mr-2" />
              <Text className="font-rubik-regular text-gray-700 flex-1">
                {property?.address}
              </Text>
            </View>
            
            <View className="rounded-xl overflow-hidden">
              <Image source={images.map} className="w-full h-48" />
            </View>
          </View>

          {/* Reviews */}
          {property?.review?.length > 0 && (
            <>
              <View className="border-b border-gray-200 my-6" />
              
              <View>
                <View className="flex-row justify-between items-center mb-4">
                  <View className="flex-row items-center">
                    <Image source={icons.star} className="size-5 mr-2" />
                    <Text className="font-rubik-bold text-gray-900">
                      {property?.ratings} ({property?.review.length} reviews)
                    </Text>
                  </View>
                  
                  <TouchableOpacity>
                    <Text className="font-rubik-bold text-primary-500">
                      See All
                    </Text>
                  </TouchableOpacity>
                </View>
                
                <View className="bg-gray-50 p-4 rounded-xl">
                  <View className="flex-row items-center mb-3">
                    <Image
                      source={{ uri: property?.review[0]?.avatar }}
                      className="size-10 rounded-full mr-3"
                    />
                    <Text className="font-rubik-bold text-gray-900">
                      {property?.review[0]?.name}
                    </Text>
                  </View>
                  
                  <Text className="font-rubik-regular text-gray-700 mb-4">
                    {property?.review[0]?.review}
                  </Text>
                  
                  <View className="flex-row justify-between">
                    <View className="flex-row items-center">
                      <Image
                        source={icons.heart}
                        className="size-5 mr-2"
                        tintColor={"#0061FF"}
                      />
                      <Text className="font-rubik-medium text-gray-700">
                        938 likes
                      </Text>
                    </View>
                    
                    <Text className="font-rubik-regular text-gray-500">
                      {new Date(property?.$createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Booking Footer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white pt-4 px-6 pb-8 border-t border-gray-200">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="font-rubik-medium text-gray-500 text-sm">
              Price
            </Text>
            <Text className="font-rubik-bold text-primary-500 text-2xl">
              ${property?.price}
              
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={handleBooking}
            disabled={loading || isBooked}
            className={`flex-1 ml-6 py-4 rounded-xl ${isBooked ? 'bg-gray-300' : 'bg-blue-500'}`}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="font-rubik-bold text-white text-center text-lg">
                {isBooked ? "Already Booked" : "Book Now"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Property;