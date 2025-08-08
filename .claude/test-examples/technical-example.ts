// Technical file - should be IGNORED by cultural compliance hook
interface Customer {
  customer_id: string;
  user_profile: UserProfile;
  client_settings: object;
}

const customerService = {
  getCustomer: async (customer_id: string) => {
    return await supabase
      .from('customers')
      .select('user_id, client_data')
      .eq('customer_id', customer_id);
  },
  
  updateClient: (clientData: any) => {
    // API service method
  }
};

export { customerService };