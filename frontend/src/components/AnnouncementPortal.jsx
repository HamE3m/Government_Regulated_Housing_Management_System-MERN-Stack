import React, { useState } from 'react';
import { Box, Button, FormControl, FormLabel, Input, Textarea, Heading, useToast, VStack, Text, Card, CardHeader, CardBody } from '@chakra-ui/react';

export default function AnnouncementPortal() {
  const toast = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5001/api/landlord/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          landlordId: '650000000000000000000001',
          buildingId: '650000000000000000000002',
          title,
          content
        })
      });
      const data = await res.json();
      if (data.success) {
        setAnnouncements([data.data, ...announcements]);
        setTitle('');
        setContent('');
        toast({ title: 'Announcement Published!', status: 'success', duration: 3000 });
      }
    } catch (err) {
      toast({ title: 'Failed to post announcement', status: 'error', duration: 3000 });
    }
  };

  return (
    <VStack align="stretch" spacing={6}>
      <Box as="form" onSubmit={handlePost} p={4} borderWidth="1px" borderRadius="lg">
        <Heading size="sm" mb={4}>Broadcast Announcement to Building Tenants</Heading>
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Title</FormLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Water Line Maintenance" />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Message Body</FormLabel>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Provide details for tenants..." />
          </FormControl>
          <Button colorScheme="teal" type="submit" alignSelf="flex-end">Publish Notice</Button>
        </VStack>
      </Box>

      <Heading size="md" mt={4}>Recent Notices</Heading>
      {announcements.map((ann, idx) => (
        <Card key={idx} variant="outline">
          <CardHeader>
            <Heading size="xs">{ann.title}</Heading>
          </CardHeader>
          <CardBody>
            <Text>{ann.content}</Text>
          </CardBody>
        </Card>
      ))}
    </VStack>
  );
}