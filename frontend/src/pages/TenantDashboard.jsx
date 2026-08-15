import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  HStack,
  Textarea,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const TenantDashboard = () => {
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  useEffect(() => {
  const loggedInTenant = localStorage.getItem("tenant");

  if (!loggedInTenant) {
    navigate("/login");
    return;
  }

  const tenantData = JSON.parse(loggedInTenant);
  setTenant(tenantData);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(
        `http://localhost:5001/api/documents/tenant/${tenantData._id}`
      );

      const data = await response.json();

      if (data.success) {
        setDocuments(data.documents);
      } else {
        console.error("Failed to fetch documents:", data.message);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setDocumentsLoading(false);
    }
  };

  fetchDocuments();
}, [navigate]);

  const logout = () => {
    localStorage.removeItem("tenant");
    navigate("/login");
  };

  if (!tenant) return null;

  return (
    <Box bg="gray.100" minH="100vh">

      {/* Header */}

      <Flex
        bg="blue.900"
        color="white"
        justify="space-between"
        align="center"
        px={10}
        py={5}
        boxShadow="md"
      >
        <Heading size="lg">
          Tenant Dashboard
        </Heading>

      <HStack gap={3}>
        <Button
          colorPalette="blue"
          onClick={() => navigate("/")}
        >
          Homepage
        </Button>

        <Button
          colorPalette="red"
          onClick={logout}
        >
          Logout
        </Button>
      </HStack>
      </Flex>

      <Box
        maxW="1300px"
        mx="auto"
        p={8}
      >

        {/* Tenant Information */}

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading
            size="md"
            color="blue.900"
            mb={6}
          >
            Tenant Information
          </Heading>

          <Flex
            wrap="wrap"
            gap={10}
            justify="space-between"
          >
            <Box>
              <Text color="gray.500">
                Name
              </Text>

              <Text
                fontWeight="bold"
                fontSize="lg"
              >
                {tenant.first_name} {tenant.last_name}
              </Text>
            </Box>

            <Box>
              <Text color="gray.500">
                Email
              </Text>

              <Text>
                {tenant.email}
              </Text>
            </Box>

            <Box>
              <Text color="gray.500">
                Phone
              </Text>

              <Text>
                {tenant.phone}
              </Text>
            </Box>

            <Box>
              <Text color="gray.500">
                NID
              </Text>

              <Text>
                {tenant.nid}
              </Text>
            </Box>
          </Flex>
        </Box>

        {/* Building Information */}

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading
            size="md"
            color="blue.900"
            mb={6}
          >
            Building Information
          </Heading>

          {tenant.building ? (
            <>
              <Flex
                wrap="wrap"
                gap={10}
              >
                <Box>
                  <Text color="gray.500">
                    Building Name
                  </Text>

                  <Text fontWeight="bold">
                    {tenant.building.name}
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">
                    Address
                  </Text>

                  <Text>
                    {tenant.building.address}
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">
                    Holding Number
                  </Text>

                  <Text>
                    {tenant.building.holdingNumber}
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">
                    Apartments
                  </Text>

                  <Text>
                    {tenant.building.total_apartments}
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">
                    Rating
                  </Text>

                  <Text>
                    ⭐ {tenant.building.rating}/5
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">
                    Status
                  </Text>

                  <Text>
                    {tenant.building.verificationStatus}
                  </Text>
                </Box>
              </Flex>

              {/* Building Announcement */}

              <Box
                mt={8}
                p={6}
                bg="blue.50"
                borderRadius="lg"
                border="1px solid"
                borderColor="blue.200"
              >
                <Heading
                  size="sm"
                  color="blue.900"
                  mb={4}
                >
                  Building Announcement
                </Heading>

                {tenant.building.announcement ? (
                  <Text
                    color="gray.700"
                    fontSize="md"
                  >
                    {tenant.building.announcement}
                  </Text>
                ) : (
                  <Text color="gray.500">
                    There are no announcements from your building.
                  </Text>
                )}
              </Box>
            </>
          ) : (
            <Text color="gray.500">
              No building assigned.
            </Text>
          )}
        </Box>

        {/* Apartment Information */}

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading
            size="md"
            color="blue.900"
            mb={6}
          >
            Apartment Information
          </Heading>

          {tenant.apartment ? (
            <Flex
              wrap="wrap"
              gap={10}
            >
              <Box>
                <Text color="gray.500">
                  Unit
                </Text>

                <Text fontWeight="bold">
                  {tenant.apartment.unit}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Floor
                </Text>

                <Text>
                  {tenant.apartment.floor}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Bedrooms
                </Text>

                <Text>
                  {tenant.apartment.bedrooms}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Bathrooms
                </Text>

                <Text>
                  {tenant.apartment.bathrooms}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Area
                </Text>

                <Text>
                  {tenant.apartment.squareFeet} sq.ft.
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Monthly Rent
                </Text>

                <Text
                  color="green.600"
                  fontWeight="bold"
                >
                  ৳{tenant.apartment.rent}
                </Text>
              </Box>
            </Flex>
          ) : (
            <Text color="gray.500">
              No apartment assigned.
            </Text>
          )}
        </Box>
        {/* Legal Documents */}

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="md"
            mb={8}
          >
            <Heading
              size="md"
              color="blue.900"
              mb={6}
            >
              Legal Documents
            </Heading>

            {documentsLoading ? (
              <Text color="gray.500">
                Loading documents...
              </Text>
            ) : documents.length === 0 ? (
              <Text color="gray.500">
                No documents have been uploaded for you.
              </Text>
            ) : (
              <Flex
                direction="column"
                gap={4}
              >
                {documents.map((document) => (
                  <Flex
                    key={document._id}
                    justify="space-between"
                    align="center"
                    p={5}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                  >
                    <Box>
                      <Text
                        fontWeight="bold"
                        fontSize="lg"
                      >
                        {document.documentName}
                      </Text>

                      <Text
                        color="gray.500"
                        fontSize="sm"
                      >
                        {document.originalFileName}
                      </Text>

                      <Text
                        color="gray.500"
                        fontSize="sm"
                      >
                        Uploaded by:{" "}
                        {document.landlord
                          ? `${document.landlord.first_name} ${document.landlord.last_name}`
                          : "Landlord"}
                      </Text>
                    </Box>

                    <Button
                      colorPalette="blue"
                      onClick={() =>
                        window.open(
                          `http://localhost:5001/api/documents/${document._id}/file`,
                          "_blank"
                        )
                      }
                    >
                      View Document
                    </Button>
                  </Flex>
                ))}
              </Flex>
            )}
          </Box>
        {/* Complaint */}

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
        >
          <Heading
            size="md"
            color="blue.900"
            mb={5}
          >
            Submit Complaint
          </Heading>

          <Textarea
            placeholder="Describe your complaint..."
            resize="vertical"
            mb={5}
          />

          <Button
            colorPalette="blue"
          >
            Submit Complaint
          </Button>
        </Box>

      </Box>

    </Box>
  );
};

export default TenantDashboard;