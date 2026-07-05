import { useState, useEffect } from 'react';
import { dbStore } from '../stores/dbStore';

export function useDb() {
  const [state, setState] = useState(dbStore.getState());

  useEffect(() => {
    // Subscribe to changes in the store
    const unsubscribe = dbStore.subscribe(() => {
      setState({ ...dbStore.getState() });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    ...state,
    navigateTo: dbStore.navigateTo.bind(dbStore),
    setDarkMode: dbStore.setDarkMode.bind(dbStore),
    registerUser: dbStore.registerUser.bind(dbStore),
    loginUser: dbStore.loginUser.bind(dbStore),
    logout: dbStore.logout.bind(dbStore),
    updateUserProfile: dbStore.updateUserProfile.bind(dbStore),
    upgradeToMember: dbStore.upgradeToMember.bind(dbStore),
    createBooking: dbStore.createBooking.bind(dbStore),
    cancelBooking: dbStore.cancelBooking.bind(dbStore),
    updateBookingStatus: dbStore.updateBookingStatus.bind(dbStore),
    submitReview: dbStore.submitReview.bind(dbStore),
    toggleFavoriteShop: dbStore.toggleFavoriteShop.bind(dbStore),
    toggleFavoriteCapster: dbStore.toggleFavoriteCapster.bind(dbStore),
    updateBarbershopProfile: dbStore.updateBarbershopProfile.bind(dbStore),
    partnerToggleSubscription: dbStore.partnerToggleSubscription.bind(dbStore),
    addCapster: dbStore.addCapster.bind(dbStore),
    updateCapster: dbStore.updateCapster.bind(dbStore),
    deleteCapster: dbStore.deleteCapster.bind(dbStore),
    addService: dbStore.addService.bind(dbStore),
    updateService: dbStore.updateService.bind(dbStore),
    deleteService: dbStore.deleteService.bind(dbStore),
    addWalkInCustomer: dbStore.addWalkInCustomer.bind(dbStore),
    addPromo: dbStore.addPromo.bind(dbStore),
    addVoucher: dbStore.addVoucher.bind(dbStore),
    deleteVoucher: dbStore.deleteVoucher.bind(dbStore),
    adminToggleVerifyMitra: dbStore.adminToggleVerifyMitra.bind(dbStore),
    adminToggleSuspendUser: dbStore.adminToggleSuspendUser.bind(dbStore),
    adminAddAppBanner: dbStore.adminAddAppBanner.bind(dbStore),
    adminToggleBannerActive: dbStore.adminToggleBannerActive.bind(dbStore),
    addNotification: dbStore.addNotification.bind(dbStore),
    markNotificationsRead: dbStore.markNotificationsRead.bind(dbStore),
    topUpBalance: dbStore.topUpBalance.bind(dbStore)
  };
}
