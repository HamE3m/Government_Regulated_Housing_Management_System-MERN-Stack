import React from 'react';
import { Container, Heading, Tabs, TabList, TabPanels, Tab, TabPanel } from '@chakra-ui/react';
import RentExpenseTracker from './RentExpenseTracker';
import MaintenanceAndComplaints from './MaintenanceAndComplaints';
import LeaseAndNidManager from './LeaseAndNidManager';
import AnnouncementPortal from './AnnouncementPortal';
import BuildingVerification from './BuildingVerification';

export default function LandlordDashboard() {
  return (
    <Container maxW="container.xl" py={8}>
      <Heading mb={6} size="lg" color="blue.700">Landlord Management Portal</Heading>
      <Tabs variant="enclosed" colorScheme="blue">
        <TabList mb={4}>
          <Tab fontWeight="bold">Expenses & Rent</Tab>
          <Tab fontWeight="bold">Maintenance & Complaints</Tab>
          <Tab fontWeight="bold">Lease & NIDs</Tab>
          <Tab fontWeight="bold">Announcements</Tab>
          <Tab fontWeight="bold">Government Verification</Tab>
        </TabList>

        <TabPanels>
          <TabPanel><RentExpenseTracker /></TabPanel>
          <TabPanel><MaintenanceAndComplaints /></TabPanel>
          <TabPanel><LeaseAndNidManager /></TabPanel>
          <TabPanel><AnnouncementPortal /></TabPanel>
          <TabPanel><BuildingVerification /></TabPanel>
        </TabPanels>
      </Tabs>
    </Container>
  );
}