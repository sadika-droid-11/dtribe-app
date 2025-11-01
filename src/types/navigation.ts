// Auth Stack Navigation Types
export type AuthStackParamList = {
  Welcome: undefined;
  Onboarding: undefined;
  MobileEntry: undefined;
  OTPVerification: { 
    phoneNumber: string;
    generatedOTP: number;
  };
  LocationEnable: undefined;
  AccountCreation: undefined;
  GetStarted: undefined;
  Terms: { url?: string };
};

// Ask Stack Navigation Types
export type AskStackParamList = {
  AskMain: undefined;
  AskDetails: {
    questionId: string;
  };
  CreateAsk: undefined;
};

// Main Stack Navigation Types
export type MainStackParamList = {
  TabNavigator: undefined;
  MyBusiness: undefined;
  MyDiscovery: undefined;
  SectionSelection: undefined;
  CategorySelection: {
    sectionId?: string;
  };
  CreateSocial: {
    sectionId: string;
    categoryId?: string;
  };
  ExploreContent: {
    initialSectionId?: string;
    initialDistanceType?: string;
    initialCityId?: string;
    listType?: 'discovery' | 'social';
  };
  NetworkError: {
    errorMessage?: string;
    onRetryRoute?: string;
    onRetryParams?: any;
  };
  Settings: undefined;
  CreateBusiness: undefined;
};

// Main Tab Navigation Types
export type MainTabParamList = {
  Home: undefined;
  Ask: undefined;
  Notifications: undefined;
  Profile: undefined;
  Explore: undefined;
};

// Drawer Navigation Types
export type DrawerParamList = {
  MainTabs: undefined;
  MyBusiness: undefined;
  MyDiscovery: undefined;
  Points: undefined;
  CreateBusiness: undefined;
  MenuItem1: undefined;
  MenuItem2: undefined;
  About: undefined;
  Help: undefined;
  Terms: undefined;
};

// Root Stack Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

// Navigation Props Types
export interface NavigationProp {
  navigate: (screen: string, params?: any) => void;
  goBack: () => void;
  reset: (state: any) => void;
}

// Screen Props Types
export interface ScreenProps<T = any> {
  navigation: NavigationProp;
  route?: {
    params?: T;
  };
}
