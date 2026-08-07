import React, { useState } from 'react';
import {
  Box, Heading, Table, Thead, Tbody, Tr, Th, Td, Select, Badge, VStack, Text, Card, CardHeader, CardBody
} from '@chakra-ui/react';

export default function MaintenanceAndComplaints() {
  const [tickets, setTickets] = useState([
    { _id: '1', tenantName: 'Rafiq Ahmed', unitNo: '3A', issue: 'Plumbing leak in bathroom', status: 'Pending' },
    { _id: '2', tenantName: 'Tanvir Hossain', unitNo: '5B', issue: 'Elevator noise issue', status: 'In Progress' }
  ]);

  const [complaints] = useState([
    { tenantName: 'Karim Ullah', category: 'Noise', details: 'Loud music past midnight from Apt 4B' }
  ]);

  const handleStatusChange = (id, newStatus) => {
    setTickets(tickets.map(t => t._id === id ? { ...t, status: newStatus } : t));
  };

  return (
    <VStack align="stretch" spacing={8}>
      <Box p={4} borderWidth="1px" borderRadius="lg">
        <Heading size="sm" mb={4}>Active Maintenance Tickets</Heading>
        <Table variant="simple">
          <Thead bg="gray.50">
            <Tr>
              <Th>Tenant Name</Th>
              <Th>Unit</Th>
              <Th>Issue Description</Th>
              <Th>Status</Th>
              <Th>Action</Th>
            </Tr>
          </Thead>
          <Tbody>
            {tickets.map((t) => (
              <Tr key={t._id}>
                <Td fontWeight="medium">{t.tenantName}</Td>
                <Td>{t.unitNo}</Td>
                <Td>{t.issue}</Td>
                <Td>
                  <Badge colorScheme={t.status === 'Resolved' ? 'green' : t.status === 'In Progress' ? 'yellow' : 'red'}>
                    {t.status}
                  </Badge>
                </Td>
                <Td>
                  <Select 
                    size="sm" 
                    value={t.status} 
                    onChange={(e) => handleStatusChange(t._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </Select>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      <Box p={4} borderWidth="1px" borderRadius="lg">
        <Heading size="sm" mb={4}>Tenant Complaints Monitoring</Heading>
        {complaints.map((c, idx) => (
          <Card key={idx} variant="outline" mb={3}>
            <CardHeader pb={1}>
              <Text fontWeight="bold">{c.tenantName} - <Badge colorScheme="purple">{c.category}</Badge></Text>
            </CardHeader>
            <CardBody pt={1}>
              <Text color="gray.700">{c.details}</Text>
            </CardBody>
          </Card>
        ))}
      </Box>
    </VStack>
  );
}