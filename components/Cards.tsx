import { View, Text, Image, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import images from "@/constants/images";
import icons from "@/constants/icons";
import { Models } from "react-native-appwrite";

interface Props {
  onPress?: () => void;
  item: Models.Document;
}

export const FeaturedCards = ({
  item: { image, rating, name, address, price },
  onPress,
}: Props) => {
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex flex-col items-start w-60 h-80 relative"
    >
      <Image source={{ uri: image }} className="size-full rounded-2xl" />
      <Image
        source={images.cardGradient}
        className="size-full rounded-2xl absolute bottom-0"
      />

      {/**ratings */}
      <View className="flex flex-row items-center bg-white/90 px-3 py-1.5 rounded-full absolute top-5 right-5">
        <Image source={icons.star} className="size-3.5" />
        <Text className="text-xs font-rubik-bold text-primary-300 ml-1">
          {rating}
        </Text>
      </View>

      {/**details */}
      <View className="flex flex-col items-start absolute bottom-5 inset-x-5">
        <Text
          className="text-xl font-rubik-extrabold text-white"
          numberOfLines={1}
        >
          {name}
        </Text>
        <Text className="text-base font-rubik text-white">{address}</Text>
        <View className="flex flex-row items-center justify-between w-full">
          <Text className="text-xl font-rubik-extrabold text-white">
            {price}
          </Text>
          <TouchableOpacity onPress={handleLike}>
            <Image 
              source={isLiked ? icons.redHeart : icons.heart} 
              className="size-5" 
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const Cards = ({
  item: { image, rating, name, address, price, bookingStatus },
  onPress,
}: Props) => {
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 w-full mt-4 px-3 py-4 rounded-lg bg-white shadow-lg shadow-black-100/70 relative"
    >
      {/**ratings */}
      <View className="flex flex-row items-center bg-white/90 px-2 p-1 rounded-full absolute top-5 right-5 z-50">
        <Image source={icons.star} className="size-2.5" />
        <Text className="text-xs font-rubik-bold text-primary-300 ml-0.5">
          {rating}
        </Text>
      </View>

      <Image source={{ uri: image }} className="w-full h-40 rounded-lg" />
      {bookingStatus && (
        <View className="absolute top-2 right-2 bg-white px-2 py-1 rounded-md">
          <Text className="text-xs font-rubik-bold text-primary-300">
            {bookingStatus}
          </Text>
        </View>
      )}
      
      {/**details */}
      <View className="flex flex-col mt-2">
        <Text className="text-base font-rubik-bold text-black-300">
          {name}
        </Text>
        <Text className="text-xs font-rubik text-black-200">{address}</Text>
        <View className="flex flex-row items-center justify-between mt-2">
          <Text className="text-base font-rubik-bold text-primary-300">
            {price}
          </Text>
          <TouchableOpacity onPress={handleLike}>
            <Image
              source={isLiked ? icons.redHeart : icons.heart}
              className="w-5 h-5 mr-2"
              tintColor={isLiked ? "red" : "#191d31"}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};