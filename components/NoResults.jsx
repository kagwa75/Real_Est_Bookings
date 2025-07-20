import { View, Text, Image } from "react-native";
import React from "react";
import images from "../constants/images";

const NoResults = () => {
  return (
    <View className="flex items-center my-5">
      <Image
        className="h-70 w-11/12"
        resizeMode="contain"
        source={images.noResult}
      />
      <Text className="text-2xl font-rubik-bold text-black-300 mt-5">
        NoResults
      </Text>
      <Text className="text-base text-black-200 mt-2">
        We could'nt find any results
      </Text>
    </View>
  );
};

export default NoResults;
