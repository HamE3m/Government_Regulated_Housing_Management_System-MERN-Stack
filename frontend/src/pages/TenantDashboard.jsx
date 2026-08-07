import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const TenantDashboard = () => {
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    const loggedInTenant = localStorage.getItem("tenant");

    if (!loggedInTenant) {
      navigate("/login");
      return;
    }

    setTenant(JSON.parse(loggedInTenant));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("tenant");
    navigate("/login");
  };

  if (!tenant) return null;

  return (
    <Flex
      direction="column"
      align="center"
      bg="gray.100"
      minH="100vh"
      p={8}
      gap={8}
    >
      {/* Tenant Information */}

      <Box
        bg="white"
        w="700px"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
      >
        <Heading mb={5}>Tenant Information</Heading>

        <VStack align="start" gap={3}>
          <Text>
            <strong>Name:</strong>{" "}
            {tenant.first_name} {tenant.last_name}
          </Text>

          <Text>
            <strong>Email:</strong> {tenant.email}
          </Text>

          <Text>
            <strong>Phone:</strong> {tenant.phone}
          </Text>

          <Text>
            <strong>NID:</strong> {tenant.nid}
          </Text>
        </VStack>
      </Box>

      {/* Building Information */}

      <Box
        bg="white"
        w="700px"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
      >
        <Heading mb={5}>Building Information</Heading>

        {tenant.building ? (
          <VStack align="start" gap={3}>
            <Text>
              <strong>Name:</strong> {tenant.building.name}
            </Text>

            <Text>
              <strong>Address:</strong>{" "}
              {tenant.building.address}
            </Text>

            <Text>
              <strong>Holding Number:</strong>{" "}
              {tenant.building.holdingNumber}
            </Text>

            <Text>
              <strong>Total Apartments:</strong>{" "}
              {tenant.building.total_apartments}
            </Text>

            <Text>
              <strong>Verification Status:</strong>{" "}
              {tenant.building.verificationStatus}
            </Text>

            <Text>
              <strong>Rating:</strong>{" "}
              {tenant.building.rating}/5
            </Text>
          </VStack>
        ) : (
          <Text color="gray.500">
            No building assigned.
          </Text>
        )}
      </Box>

      {/* Apartment Information */}

      <Box
        bg="white"
        w="700px"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
      >
        <Heading mb={5}>Apartment Information</Heading>

        {tenant.apartment ? (
          <VStack align="start" gap={3}>
            <Text>
              <strong>Unit:</strong>{" "}
              {tenant.apartment.unit}
            </Text>

            <Text>
              <strong>Floor:</strong>{" "}
              {tenant.apartment.floor}
            </Text>

            <Text>
              <strong>Bedrooms:</strong>{" "}
              {tenant.apartment.bedrooms}
            </Text>

            <Text>
              <strong>Bathrooms:</strong>{" "}
              {tenant.apartment.bathrooms}
            </Text>

            <Text>
              <strong>Area:</strong>{" "}
              {tenant.apartment.squareFeet} sq.ft.
            </Text>

            <Text>
              <strong>Monthly Rent:</strong> ৳
              {tenant.apartment.rent}
            </Text>

            <Text>
              <strong>Occupied:</strong>{" "}
              {tenant.apartment.isOccupied
                ? "Yes"
                : "No"}
            </Text>
          </VStack>
        ) : (
          <Text color="gray.500">
            No apartment assigned.
          </Text>
        )}
      </Box>

      {/* Complaint Box */}

      <Box
        bg="white"
        w="700px"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
      >
        <Heading mb={5}>Submit Complaint</Heading>

        <Textarea
          placeholder="Describe your complaint..."
          mb={4}
          resize="vertical"
        />

        <Button colorScheme="blue">
          Submit Complaint
        </Button>
      </Box>

      {/* Logout */}

      <Button
        colorScheme="red"
        size="lg"
        onClick={logout}
      >
        Logout
      </Button>
    </Flex>
  );
};

export default TenantDashboard;