import images from "@/constants/images";
import { Link, router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Search from "@/components/search";
import { SafeAreaView } from "react-native-safe-area-context";
import icons from "@/constants/icons";
import { Cards, FeaturedCards } from "@/components/Cards";
import Filters from "@/components/Filters";
import { useGlobalContext } from "@/lib/GlobalProvider";
import { useAppwrite } from "@/lib/useAppwrite";
import { getLatestProperties, getProperties } from "@/lib/appwrite";
import { useEffect } from "react";
import seed from "@/lib/seed";
import None from "../../../components/None";

export default function Index() {
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();

  const {
    data: properties,
    loading,
    refetch,
  } = useAppwrite({
    fn: getProperties,
    params: {
      filter: params.filter!,
      query: params.query!,
      limit: 20,
    },
    skip: true,
  });

  const handleCardPress = (id: string) => router.push(`/properties/${id}`);

  useEffect(() => {
    refetch({
      filter: params.filter!,
      query: params.query!,
      limit: 20,
    });
  }, [params.filter, params.query]);
  return (
    <SafeAreaView className="bg-white h-full">
      <FlatList
        data={properties}
        renderItem={({ item }) => (
          <Cards item={item} onPress={() => handleCardPress(item.$id)} />
        )}
        keyExtractor={(item) => item.$id}
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="flex gap-5 px-5"
        showsVerticalScrollIndicator={true}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size={"large"} className="text-primary-300" />
          ) : (
            <None />
          )
        }
        ListHeaderComponent={
          <View className="px-5 ">
            <View className="flex flex-row items-center justify-between mt-5">
              <TouchableOpacity
                onPress={() => router.back()}
                className="bg-primary-200 rounded-full flex flex-row size-11 justify-center items-center"
              >
                <Image source={icons.backArrow} className=" size-5" />
              </TouchableOpacity>

              <Text className="text-black font-rubik-bold text-base text-center mr-2">
                Search for your Ideal Home
              </Text>
              <Image source={icons.bell} />
            </View>
            <Search />
            <View className="mt-5">
              <Filters />
              <Text className="font-rubik-bold mt-5 text-black-300 text-xl">
                {" "}
                Found {properties?.length} Properties{" "}
              </Text>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
