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
  const { user } = useGlobalContext();

  const params = useLocalSearchParams<{ query?: string; filter?: string }>();

  const { data: latestProperties, loading: latestPropertiesLoading } =
    useAppwrite({ fn: getLatestProperties });
    console.log("latest:",latestProperties)
  const {
    data: properties,
    loading,
    refetch,
  } = useAppwrite({
    fn: getProperties,
    params: {
      filter: params.filter!,
      query: params.query!,
      limit: 6,
    },
    skip: true,
  });

  const handleCardPress = (id: string) => router.push(`/properties/${id}`);

  useEffect(() => {
    refetch({
      filter: params.filter!,
      query: params.query!,
      limit: 6,
    });
  }, [params.filter, params.query]);
  return (
    <SafeAreaView className="bg-white h-full">
      {/*<TouchableOpacity onPress={() => seed()}>
        <Text className="w-full p-5 bg-primary-300 text-purple-50">Seed</Text>
      </TouchableOpacity>*/}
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
            <View className="  flex flex-row items-center justify-between mt-5">
              <View className=" flex flex-row items-center">
                <Image
                  source={{ uri: user?.avatar }}
                  className="size-12 rounded-full"
                />
                <View className="flex flex-col items-start justify-center ml-2">
                  <Text className="text-xs font-rubik text-black-100">
                    Aloo
                  </Text>
                  <Text className="text-base font-rubik-medium text-black-300">
                    {user?.name}
                  </Text>
                </View>
              </View>

              <View>
                <Image source={icons.bell} />
              </View>
            </View>

            <Search />

            <View className="my-5">
              <View className="flex flex-row justify-between items-center">
                <Text className="font-rubik-bold text-black-300 text-xl">
                  Featured
                </Text>
                <TouchableOpacity>
                  <Text className="font-rubik-bold text-primary-300 text-base">
                    See All
                  </Text>
                </TouchableOpacity>
              </View>
              {latestPropertiesLoading ? (
                <ActivityIndicator
                  size={"large"}
                  className="text-primary-300"
                />
              ) : !latestProperties || latestProperties.length == 0 ? (
                <None />
              ) : (
                <FlatList
                  data={latestProperties}
                  renderItem={({ item }) => (
                    <FeaturedCards
                      item={item}
                      onPress={() => handleCardPress(item.$id)}
                    />
                  )}
                  keyExtractor={(item) => item.$id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="flex gap-5 mt-5"
                />
              )}
            </View>
            <View className="flex flex-row justify-between items-center">
              <Text className="font-rubik-bold text-black-300 text-xl">
                Our Recommendations
              </Text>
              <TouchableOpacity>
                <Text className="font-rubik-bold text-primary-300 text-base">
                  See All
                </Text>
              </TouchableOpacity>
            </View>
            <Filters />
          </View>
        }
      />
    </SafeAreaView>
  );
}
