import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LevelPreference from '../src/components/ui/LevelPreference';
import * as profileService from '../src/services/profileService';
import { useUserStore } from '../src/store/useUserStore';
import { t } from '../src/i18n';
import * as languages from '../src/languages';

jest.mock('../src/services/profileService');
const fetchProfile = profileService.fetchProfile as jest.Mock;
const setLearnerLevel = profileService.setLearnerLevel as jest.Mock;

const profile = (cefrLevel: string) => ({
  id: 'p', cefrLevel, topicPreferences: {}, streakDays: 0, lastActiveAt: null, totalWordsSeen: 0, nativeLanguage: 'it',
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  setLearnerLevel.mockImplementation(async (l: string) => l);
  useUserStore.setState({ cefrLevel: 'A2' });
});

describe('LevelPreference', () => {
  it('shows every level of the language with the current one selected', async () => {
    fetchProfile.mockResolvedValue(profile('A2'));
    const { findByTestId } = render(<LevelPreference />);
    expect((await findByTestId('level-chip-A2')).props.accessibilityState.selected).toBe(true);
    expect((await findByTestId('level-chip-C2')).props.accessibilityState.selected).toBe(false);
  });

  it('saves a tap at once and updates the user store', async () => {
    fetchProfile.mockResolvedValue(profile('A2'));
    const { findByTestId } = render(<LevelPreference />);
    fireEvent.press(await findByTestId('level-chip-B1'));
    await waitFor(() => expect(setLearnerLevel).toHaveBeenCalledWith('B1'));
    await waitFor(() => expect(useUserStore.getState().cefrLevel).toBe('B1'));
    expect((await findByTestId('level-chip-B1')).props.accessibilityState.selected).toBe(true);
  });

  it('does not save the level it already has', async () => {
    fetchProfile.mockResolvedValue(profile('A2'));
    const { findByTestId } = render(<LevelPreference />);
    fireEvent.press(await findByTestId('level-chip-A2'));
    expect(setLearnerLevel).not.toHaveBeenCalled();
  });

  it('reverts and shows a generic message when saving fails', async () => {
    fetchProfile.mockResolvedValue(profile('A2'));
    setLearnerLevel.mockRejectedValue(new Error('disk exploded: /data/secret'));
    const { findByTestId, findByText, queryByText } = render(<LevelPreference />);
    fireEvent.press(await findByTestId('level-chip-B1'));
    expect(await findByText(t('settings_level_error'))).toBeTruthy();
    expect(queryByText(/disk exploded/)).toBeNull();
    expect((await findByTestId('level-chip-A2')).props.accessibilityState.selected).toBe(true);
    expect(useUserStore.getState().cefrLevel).toBe('A2');
    expect(console.error).toHaveBeenCalled();
  });

  it('renders nothing for a language with one level', async () => {
    const pack = languages.getActivePack();
    jest.spyOn(languages, 'getActivePack').mockReturnValue({ ...pack, levels: ['A1'] } as never);
    fetchProfile.mockResolvedValue(profile('A1'));
    const { queryByTestId, toJSON } = render(<LevelPreference />);
    await waitFor(() => expect(fetchProfile).not.toHaveBeenCalled());
    expect(queryByTestId('level-chip-A1')).toBeNull();
    expect(toJSON()).toBeNull();
  });
});
