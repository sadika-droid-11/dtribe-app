import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AskScreen, AskDetailsScreen, CreateAskScreen } from '@/screens/main';
import { AskStackParamList } from '@/types';

const Stack = createStackNavigator<AskStackParamList>();

export const AskNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="AskMain" 
        component={AskScreen} 
      />
      <Stack.Screen 
        name="AskDetails" 
        component={AskDetailsScreen}
      />
      <Stack.Screen 
        name="CreateAsk" 
        component={CreateAskScreen}
      />
    </Stack.Navigator>
  );
};
