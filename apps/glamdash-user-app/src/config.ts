import {Platform} from 'react-native';

// Use 10.0.2.2 for Android emulator to connect to host machine's localhost
const localApiUrl = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

export const API_URL = localApiUrl;