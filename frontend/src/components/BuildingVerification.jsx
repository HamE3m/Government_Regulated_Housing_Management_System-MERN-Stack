import React, { useState } from 'react';
import { Box, Button, FormControl, FormLabel, Input, Heading, useToast, VStack, Badge, Text } from '@chakra-ui/react';

export default function BuildingVerification() {
  const toast = useToast();
  const [docUrl, setDocUrl] = useState('');
  const [status, setStatus] = useState('Unverified');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5001/api/landlord/verify-building', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          landlordId: '650000000000000000000001',
          buildingId: '650000000000000000000002',
          documents: [docUrl]
        })
      });
      const data = await res.json();
      if (data.success) {
        setStatus('Pending Auditor Review');
        setDocUrl('');
        toast({ title: 'Verification Submitted to Government Auditor!', status: 'info', duration: 4000 });
      }
    } catch (err) {
      toast({ title: 'Error submitting verification', status: 'error', duration: 3000 });
    }
  };

  return (
    <Box p={4} borderWidth="1px" borderRadius="lg">
      <Heading size="sm" mb={2}>Government Property Verification Request</Heading>
      <Text mb={4} color="gray.600">Submit legal property documents (Holding tax / Trade license URL) for government auditor approval.</Text>
      
      <Box mb={4}>
        <Text fontWeight="bold">Current Status: <Badge colorScheme={status === 'Unverified' ? 'red' : 'yellow'}>{status}</Badge></Text>
      </Box>

      <VStack as="form" onSubmit={handleSubmit} spacing={4} align="stretch">
        <FormControl isRequired>
          <FormLabel>Document Link / Drive URL</FormLabel>
          <Input value={docUrl} onChange={(e) => setDocUrl(e.target.value)} placeholder="https://drive.google.com/your-doc-link" />
        </FormControl>
        <Button colorScheme="purple" type="submit">Submit Documents for Audit</Button>
      </VStack>
    </Box>
  );
}