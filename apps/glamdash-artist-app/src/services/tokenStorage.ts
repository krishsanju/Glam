import * as Keychain from 'react-native-keychain';

const SERVICE_NAME = 'com.glamdash.artist';

export const saveToken = async (token: string) => {
  try {
    await Keychain.setGenericPassword('userToken', token, {service: SERVICE_NAME});
  } catch (error) {
    console.error('Could not save token', error);
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getGenericPassword({service: SERVICE_NAME});
    return credentials ? credentials.password : null;
  } catch (error) {
    console.error('Could not get token', error);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await Keychain.resetGenericPassword({service: SERVICE_NAME});
  } catch (error) {
    console.error('Could not remove token', error);
  }
};