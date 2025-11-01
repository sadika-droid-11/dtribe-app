import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { TabNavigator } from './TabNavigator';
import {
  MyBusinessScreen,
  MyDiscoveryScreen,
  SectionSelectionScreen,
  CategorySelectionScreen,
  CreateSocialScreen,
  ExploreContentScreen,
  SettingsScreen,
  CreateBusinessScreen,
} from '@/screens/main';
import { NetworkErrorScreen } from '@/screens/common/NetworkErrorScreen';

const Stack = createStackNavigator<MainStackParamList>();

export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TabNavigator" component={TabNavigator} />
      <Stack.Screen name="MyBusiness" component={MyBusinessScreen} />
      <Stack.Screen name="CreateBusiness" component={CreateBusinessScreen} />
      <Stack.Screen name="MyDiscovery" component={MyDiscoveryScreen} />
      <Stack.Screen name="SectionSelection" component={SectionSelectionScreen} />
      <Stack.Screen name="CategorySelection" component={CategorySelectionScreen} />
      <Stack.Screen name="CreateSocial" component={CreateSocialScreen} />
      <Stack.Screen name="ExploreContent" component={ExploreContentScreen} />
      <Stack.Screen name="NetworkError" component={NetworkErrorScreen} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};
