import React, { useState } from 'react';
import {
  Box, Button, FormControl, FormLabel, Input, Select, Table, Thead, Tbody, Tr, Th, Td, Heading, useToast, VStack, HStack, Link
} from '@chakra-ui/react';

export default function LeaseAndNidManager() {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [form, setForm] = useState({ tenantName: '', docType: 'Lease Agreement', fileUrl: '' });

  const handleAddDoc = async (e) => {
    e.preventDefault();
    if (!form.tenantName || !form.fileUrl) return;

    try {
      const res = await fetch('http://localhost:5001/api/landlord/lease-docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          landlordId: '650000000000000000000001',
          ...form
        })
      });
      const data = await res.json();
      if (data.success) {
        setDocs([...docs, data.data]);
        setForm({ tenantName: '', docType: 'Lease Agreement', fileUrl: '' });
        toast({ title: 'Document Stored Successfully!', status: 'success', duration: 3000 });
      }
    } catch (err) {
      toast({ title: 'Failed to upload document reference', status: 'error', duration: 3000 });
    }
  };

  return (
    <VStack align="stretch" spacing={6}>
      <Box as="form" onSubmit={handleAddDoc} p={4} borderWidth="1px" borderRadius="lg">
        <Heading size="sm" mb={4}>Store Lease Document or Tenant NID</Heading>
        <HStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Tenant Name</FormLabel>
            <Input 
              value={form.tenantName} 
              onChange={(e) => setForm({ ...form, tenantName: e.target.value })} 
              placeholder="e.g. Ahmed Kamal" 
            />
          </FormControl>
          <FormControl>
            <FormLabel>Document Type</FormLabel>
            <Select 
              value={form.docType} 
              onChange={(e) => setForm({ ...form, docType: e.target.value })}
            >
              <option value="Lease Agreement">Lease Agreement</option>
              <option value="Tenant NID">Tenant NID</option>
              <option value="Utility Bill">Utility Bill</option>
            </Select>
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Document URL / Storage Link</FormLabel>
            <Input 
              value={form.fileUrl} 
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} 
              placeholder="https://drive.google.com/..." 
            />
          </FormControl>
          <Button colorScheme="blue" type="submit" mt={8}>Save Record</Button>
        </HStack>
      </Box>

      <Table variant="simple" borderWidth="1px" borderRadius="md">
        <Thead bg="gray.50">
          <Tr>
            <Th>Tenant Name</Th>
            <Th>Document Type</Th>
            <Th>Link</Th>
            <Th>Date Uploaded</Th>
          </Tr>
        </Thead>
        <Tbody>
          {docs.map((doc, idx) => (
            <Tr key={idx}>
              <Td fontWeight="bold">{doc.tenantName}</Td>
              <Td>{doc.docType}</Td>
              <Td>
                <Link href={doc.fileUrl} isExternal color="blue.500">View File</Link>
              </Td>
              <Td>{new Date(doc.uploadedAt || Date.now()).toLocaleDateString()}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </VStack>
  );
}