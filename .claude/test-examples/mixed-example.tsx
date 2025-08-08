// Mixed file - should ONLY flag UI contexts, ignore technical ones
import { CustomerService } from './services/customerService'; // Technical import - IGNORE

interface CustomerData {  // Technical interface - IGNORE
  customer_id: string;
  user_profile: object;
}

const Component = () => {
  const customerData = CustomerService.getCustomer(); // Technical variable - IGNORE
  
  // @technical-field
  const customer_api_endpoint = '/api/customers'; // With escape annotation - IGNORE
  
  return (
    <div>
      <Text>Welcome customer!</Text>  {/* UI text - SHOULD FLAG */}
      <Label>Customer Name</Label>     {/* UI text - SHOULD FLAG */}
      
      {/* Technical usage in non-UI context - IGNORE */}
      {customerData.customer_id}
      
      <Button 
        title="Save Customer"           // UI text - SHOULD FLAG
        onClick={() => {
          console.log('customer_id:', customerData.customer_id); // Technical log - IGNORE
        }}
      />
    </div>
  );
};