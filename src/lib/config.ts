import Constants from 'expo-constants';

type Extra = { apiUrl?: string; googleWebClientId?: string; googleIosClientId?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const config = {
  apiUrl: (extra.apiUrl ?? 'http://localhost:5080').replace(/\/+$/, ''),
  googleWebClientId: extra.googleWebClientId ?? '',
  googleIosClientId: extra.googleIosClientId ?? '',
};
