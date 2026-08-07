import React, { useState } from 'react';
import {
  Box, Button, FormControl, FormLabel, Input, Select,
  Table, Thead, Tbody, Tr, Th, Td, Heading, useToast, VStack, HStack, Card, CardBody, Stat, StatLabel, StatNumber
} from '@chakra-ui/react';

export default function RentExpenseTracker() {
  const toast = useToast();
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', category: 'Maintenance' });

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return;

    try {
      // API call to backend route
      const res = await fetch('http://localhost:5001/api/landlord/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          landlordId: '650000000000000000000001', // Sample ID (Will connect to Auth user)
          buildingId: '650000000000000000000002', // Sample ID
          ...form,
          amount: Number(form.amount)
        })
      });
      const data = await res.json();
      if (data.success) {
        setExpenses([...expenses, data.data]);
        setForm({ title: '', amount: '', category: 'Maintenance' });
        toast({ title: 'Expense Added!', status: 'success', duration: 3000, isClosable: true });
      }
    } catch (err) {
      toast({ title: 'Error adding expense', status: 'error', duration: 3000, isClosable: true });
    }
  };

  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <VStack align="stretch" spacing={6}>
      <Card variant="outline">
        <CardBody>
          <Stat>
            <StatLabel fontStyle="bold">Total Expenses Tracked</StatLabel>
            <StatNumber color="red.500">৳{totalExpense}</StatNumber>
          </Stat>
        </CardBody>
      </Card>

      <Box as="form" onSubmit={handleAddExpense} p={4} borderWidth="1px" borderRadius="lg">
        <Heading size="sm" mb={4}>Add New Property Expense</Heading>
        <HStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Title</FormLabel>
            <Input 
              value={form.title} 
              onChange={(e) => setForm({ ...form, title: e.target.value })} 
              placeholder="e.g. Lift Repair" 
            />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Amount (BDT)</FormLabel>
            <Input 
              type="number" 
              value={form.amount} 
              onChange={(e) => setForm({ ...form, amount: e.target.value })} 
              placeholder="5000" 
            />
          </FormControl>
          <FormControl>
            <FormLabel>Category</FormLabel>
            <Select 
              value={form.category} 
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Maintenance">Maintenance</option>
              <option value="Utility">Utility</option>
              <option value="Tax">Tax</option>
              <option value="Other">Other</option>
            </Select>
          </FormControl>
          <Button colorScheme="blue" type="submit" mt={8}>Add Expense</Button>
        </HStack>
      </Box>

      <Table variant="simple" borderWidth="1px" borderRadius="md">
        <Thead bg="gray.50">
          <Tr>
            <Th>Title</Th>
            <Th>Category</Th>
            <Th>Amount (BDT)</Th>
            <Th>Date</Th>
          </Tr>
        </Thead>
        <Tbody>
          {expenses.map((exp, idx) => (
            <Tr key={idx}>
              <Td>{exp.title}</Td>
              <Td>{exp.category}</Td>
              <Td>৳{exp.amount}</Td>
              <Td>{new Date(exp.date || Date.now()).toLocaleDateString()}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </VStack>
  );
}