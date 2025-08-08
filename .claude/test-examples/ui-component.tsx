// UI Component - should FLAG customer terminology 
import React from 'react';

export const CustomerWelcome = () => {
  return (
    <div>
      <Text>Welcome customer to our salon!</Text>
      <Label>Customer Information</Label>
      <Button title="Add Customer" />
      <Input placeholder="Enter customer name" />
    </div>
  );
};

const toast = {
  error: (message: string) => {
    alert("Customer not found"); // This should be flagged
  },
  success: () => {
    alert("Customer saved successfully"); // This should be flagged
  }
};