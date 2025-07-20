import { 
  FlatList, 
  Text, 
  View, 
  Image, 
  ActivityIndicator, 
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Linking
} from "react-native";
import { useAppwrite } from "@/lib/useAppwrite";
import { getUserBookings, cancelBooking, proceedBooking } from "@/lib/appwrite";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useGlobalContext } from "@/lib/GlobalProvider";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";

import noResult from "@/assets/images/no-result.png";
import icons from "@/constants/icons";
import { Models } from "react-native-appwrite";

const Bookings = () => {
  const { user } = useGlobalContext();
  const { data: bookings, loading, refetch } = useAppwrite<Models.Document[]>({
  fn: async () => {
    if (user?.$id) {
    return await getUserBookings(user.$id);
  }
  return []; // Return empty array if no user ID
  
  }
});
useEffect(() => {
  if (user?.$id) {
    refetch();
  } else {
    setSelectedBooking(null)
    // You might need to modify useAppwrite to support this
  }
}, [user?.$id]);
  // State for proceed booking modal
  const [isProceedModalVisible, setIsProceedModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user?.$id) {
      refetch();
      }
      
    }, [user?.$id])
  );

     const handleCancelBooking = async (bookingId: string) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        {
          text: "No",
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: async () => {
            try {
              await cancelBooking(bookingId);
              refetch();
              Alert.alert("Success", "Your booking has been cancelled");
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  const handleOpenProceedModal = (booking: any) => {
    setSelectedBooking(booking);
    setMessage(`Hi, I'm interested in proceeding with the booking for ${booking.propertyName}. Let's discuss the payment terms.`);
    setIsProceedModalVisible(true);
  };

  const handleProceedBooking = async () => {
  if (!message.trim()) {
    Alert.alert("Error", "Please enter a message");
    return;
  }

  if (!selectedBooking) return;

  setIsSubmitting(true);
  
  try {
    // 1. First validate email
    if (!selectedBooking.agentEmail) {
      Alert.alert("Error", "No agent email available");
      return;
    }

    const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isValidEmail(selectedBooking.agentEmail)) {
      Alert.alert("Error", "The agent email format is incorrect");
      return;
    }

    // 2. Send to backend
    await proceedBooking({
      bookingId: selectedBooking.$id,
      userId: user?.$id,
      agentId: selectedBooking.agentId,
      propertyId: selectedBooking.propertyId,
      message: message
    });

    // 3. Send email (handle separately as it might fail but we still want to proceed)
    try {
      const mailtoUrl = `mailto:${selectedBooking.agentEmail}?subject=Regarding ${selectedBooking.propertyName}&body=${encodeURIComponent(message)}`;
      await Linking.openURL(mailtoUrl);
    } catch (emailError) {
      console.warn("Failed to open email client:", emailError);
      // Don't show error to user - the backend submission was successful
    }

    setIsProceedModalVisible(false);
    refetch();
    Alert.alert(
      "Success", 
      "Your booking request has been submitted. The agent will contact you shortly."
    );
  } catch (error: any) {
    Alert.alert(
      "Error", 
      error.message || "Failed to submit booking request"
    );
  } finally {
    setIsSubmitting(false);
  }
};

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "in_progress":
        return 'bg-blue-100 text-green-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <SafeAreaView className="bg-white h-full">
      <View className="px-5 pt-5 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={icons.backArrow} className="w-6 h-6" />
        </TouchableOpacity>
        <Text className="text-2xl font-rubik-bold text-black-300">
          My Bookings
        </Text>
        <View className="w-6" /> {/* Spacer for alignment */}
      </View>

      {/* Proceed Booking Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={isProceedModalVisible}
        onRequestClose={() => setIsProceedModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center items-center bg-black bg-opacity-50 p-5"
        >
          <View className="bg-white rounded-xl p-5 w-full max-w-md">
            <Text className="text-lg font-rubik-bold mb-4">Contact Property Agent</Text>
            
            <Text className="text-gray-600 mb-2">
              You're about to contact the agent for: {selectedBooking?.propertyName}
            </Text>
            
            <TextInput
              className="border border-gray-300 rounded-lg p-3 h-32 text-gray-700 mb-4"
              multiline
              placeholder="Type your message here..."
              value={message}
              onChangeText={setMessage}
              editable={!isSubmitting}
            />
            
            <View className="flex-row justify-end space-x-3">
              <TouchableOpacity
                className="px-4 py-2 border border-gray-300 rounded-lg"
                onPress={() => setIsProceedModalVisible(false)}
                disabled={isSubmitting}
              >
                <Text className="text-gray-700">Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                className="px-4 py-2 bg-primary-300 rounded-lg"
                onPress={handleProceedBooking}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white">Send Message</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.$id}
        contentContainerClassName="pb-20 px-5"
        renderItem={({ item }) => (
          <View className="mt-4 p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
            <View className="flex-row">
              <Image
                source={{ uri: item.image }}
                className="w-20 h-20 rounded-lg"
                resizeMode="cover"
              />
              <View className="ml-4 flex-1">
                <Text className="font-rubik-bold text-lg">{item.propertyName}</Text>
                <Text className="text-primary-300 mt-1">${item.price}</Text>
                
                <View className="flex-row mt-2 items-center">
                  <Image source={icons.calendar} className="w-4 h-4 mr-1" />
                  <Text className="text-gray-500 text-sm">
                    {formatDate(item.startDate)} - {formatDate(item.endDate)}
                  </Text>
                </View>
                
                <View className="mt-2 flex-row items-center">
                  <View className={`px-2 py-1 rounded-md ${getStatusColor(item.status)}`}>
                    <Text className={`text-xs font-rubik-bold`}>
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            
            {item.status === 'pending' && (
              <View>
                <TouchableOpacity
                  onPress={() => handleCancelBooking(item.$id)}
                  className="mt-3 bg-red-50 py-2 rounded-lg items-center border border-red-100"
                >
                  <Text className="text-red-600 font-rubik-bold">Cancel Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleOpenProceedModal(item)}
                  className="mt-3 bg-transparent py-2 rounded-lg items-center border border-green-100"
                >
                  <Text className="text-green-600 font-rubik-bold">Proceed</Text>
                </TouchableOpacity>
              </View>
            )}

            {item.status === 'confirmed' && (
              <TouchableOpacity
                onPress={() => router.push(`/properties/${item.propertyId}`)}
                className="mt-3 bg-primary-50 py-2 rounded-lg items-center border border-primary-100"
              >
                <Text className="text-primary-600 font-rubik-bold">View Property</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" className="mt-10" />
          ) : (
            <View className="flex items-center justify-center mt-20 px-5">
              <Image 
                source={noResult} 
                className="w-40 h-40"
              />
              <Text className="text-lg text-gray-500 mt-5 text-center">
                You haven't made any bookings yet
              </Text>
              <TouchableOpacity 
                className="mt-5 bg-primary-300 px-6 py-3 rounded-full"
                onPress={() => router.push("/")}
              >
                <Text className="text-white font-rubik-bold">Browse Properties</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

export default Bookings;