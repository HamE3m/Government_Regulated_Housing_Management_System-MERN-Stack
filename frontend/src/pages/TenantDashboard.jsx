import { Box, Button, Flex, Heading, Text, HStack, Textarea, SimpleGrid, Spinner} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const TenantDashboard = () => {
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);

  // DESCO States
  const [descoInfo, setDescoInfo] = useState(null); 
  const [rechargeHistory, setRechargeHistory] = useState([]);
  const [usageHistory, setUsageHistory] = useState([]);

  const [descoLoading, setDescoLoading] = useState(false);
  const [descoError, setDescoError] = useState("");

  useEffect(() => {
  const loggedInTenant = localStorage.getItem("tenant");

  if (!loggedInTenant) {
    navigate("/login");
    return;
  }

  const tenantData = JSON.parse(loggedInTenant);
  setTenant(tenantData);

// Fetch DESCO data ________________________________________________________________________________________________________________________________
  const fetchDescoData = async () => {
      if (!tenantData?.apartment?._id) {
          return;
      }
      if (!tenantData?.apartment?.desco_account) {
          return;
      }
      setDescoLoading(true);
      setDescoError("");

      try {
          const apartmentId = tenantData.apartment._id;

          const [ balanceResponse, rechargeResponse, usageResponse] = await Promise.all([ //Promise all because fetching all three data at the same time
              fetch(`http://localhost:5001/api/desco/apartment/${apartmentId}`),
              fetch(`http://localhost:5001/api/desco/apartment/${apartmentId}/recharge-history`),
              fetch(`http://localhost:5001/api/desco/apartment/${apartmentId}/usage-history`)
          ]);

          const balanceResult = await balanceResponse.json();
          const rechargeResult = await rechargeResponse.json();
          const usageResult = await usageResponse.json();
          console.log("Recharge API response:", rechargeResult);
          console.log("Usage API response:", usageResult);

          // Check Balance + customer information
          if (!balanceResponse.ok || !balanceResult.success) {
              throw new Error( balanceResult.message || "Failed to fetch DESCO information" );
          }
          setDescoInfo(balanceResult.data);
          if (rechargeResult.success) {
              console.log("Recharge history:", rechargeResult.history);
              setRechargeHistory(rechargeResult.history || []);
          }
          if (usageResult.success) {
              console.log("Usage history:", usageResult.usage);
              setUsageHistory(usageResult.usage || []);
          }
      } catch (error) {
          console.error("DESCO error:", error);
          setDescoError(error.message);
      } finally {
          setDescoLoading(false);
      }
  };
  fetchDescoData();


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


  // Last 10 days of electricity cost
  const dailyUsageHistory = [...usageHistory]
    .map((item) => ({
      ...item,
      parsedDate: new Date(item.date),
      consumedTaka: Number(item.consumedTaka || 0),
    }))
    .filter((item) => !isNaN(item.parsedDate.getTime()))
    .sort((a, b) => a.parsedDate - b.parsedDate)
    .slice(-10);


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



        {/* DESCO data */}
        <Box>

            {/* ACCOUNT INFORMATION */}
            <Box
                p={5}
                bg="gray.50"
                borderRadius="lg"
                border="1px solid"
                borderColor="gray.200"
            >
                <Flex
                    justify="space-between"
                    align="center"
                    mb={4}
                >
                    <Heading
                        size="sm"
                        color="blue.900"
                    >
                        DESCO Account Information
                    </Heading>
                </Flex>

                <SimpleGrid
                    columns={{
                        base: 1,
                        sm: 2,
                        lg: 4
                    }}
                    gap={4}
                >

                    {/* Account Number */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Account Number
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                            color="blue.900"
                        >
                            {tenant.apartment.desco_account}
                        </Text>
                    </Box>

                    {/* Current Balance */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Current Balance
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="lg"
                            color="green.600"
                        >
                            ৳{descoInfo?.balance?.balance ?? "N/A"}
                        </Text>
                    </Box>

                    {/* Customer Name */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Customer
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                        >
                            {descoInfo?.customer?.customerName || "N/A"}
                        </Text>
                    </Box>

                    {/* Meter Number */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Meter Number
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                        >
                            {descoInfo?.customer?.meterNo || "N/A"}
                        </Text>
                    </Box>

                </SimpleGrid>

                {/* Address */}
                <Box mt={4}>
                    <Text
                        color="gray.500"
                        fontSize="xs"
                        mb={1}
                    >
                        Address
                    </Text>

                    <Text
                        fontWeight="bold"
                        fontSize="sm"
                    >
                        {descoInfo?.customer?.installationAddress || "N/A"}
                    </Text>
                </Box>
            </Box>


            {/*  USAGE + RECHARGE HISTORY */}
            <SimpleGrid
                columns={{
                    base: 1,
                    lg: 2
                }}
                gap={5}
                mt={5}
            >

                {/* 10 DAY ELECTRICITY USAGE */}

                <Box
                    p={5}
                    bg="white"
                    borderRadius="lg"
                    border="1px solid"
                    borderColor="gray.200"
                >

                    <Heading
                        size="sm"
                        color="blue.900"
                        mb={1}
                    >
                        Last 10 Day Electricity Usage
                    </Heading>

                    <Text
                        color="gray.500"
                        fontSize="xs"
                        mb={5}
                    >
                        in BDT
                    </Text>

                    {dailyUsageHistory.length === 0 ? (

                        <Text
                            color="gray.500"
                            fontSize="sm"
                        >
                            No usage data available.
                        </Text>

                    ) : (

                        <Box
                            width="100%"
                            height="280px"
                        >

                            <Flex
                                align="flex-end"
                                justify="space-between"
                                width="100%"
                                height="240px"
                                px={1}
                                gap={2}
                            >

                                {dailyUsageHistory.map((item, index) => {

                                    const value =
                                        Number(item.consumedTaka || 0);

                                    const maxValue = Math.max(
                                        ...dailyUsageHistory.map(
                                            usage =>
                                                Number(
                                                    usage.consumedTaka || 0
                                                )
                                        ),
                                        1
                                    );

                                    const barHeight =
                                        (value / maxValue) * 180;

                                    return (
                                        <Flex
                                            key={index}
                                            direction="column"
                                            align="center"
                                            justify="flex-end"
                                            height="240px"
                                            flex="1"
                                            minW="0"
                                        >

                                            {/* Amount */}
                                            <Text
                                                fontSize="9px"
                                                color="gray.600"
                                                mb={1}
                                                whiteSpace="nowrap"
                                            >
                                                ৳{value.toFixed(2)}
                                            </Text>

                                            {/* Bar */}
                                            <Box
                                                width="100%"
                                                maxW="40px"
                                                height={`${Math.max(
                                                    barHeight,
                                                    value > 0 ? 5 : 2
                                                )}px`}
                                                bg="blue.500"
                                                borderRadius="md"
                                                title={`৳${value.toFixed(2)}`}
                                            />

                                            {/* Date */}
                                            <Text
                                                fontSize="9px"
                                                color="gray.500"
                                                mt={2}
                                                whiteSpace="nowrap"
                                            >
                                                {item.parsedDate.toLocaleDateString(
                                                    "en-US",
                                                    {
                                                        month: "short",
                                                        day: "numeric"
                                                    }
                                                )}
                                            </Text>

                                        </Flex>
                                    );
                                })}

                            </Flex>

                        </Box>
                    )}

                </Box>


                {/* 6 Month RECHARGE HISTORY */}
                <Box
                    p={5}
                    bg="white"
                    borderRadius="lg"
                    border="1px solid"
                    borderColor="gray.200"
                >

                    <Flex
                        justify="space-between"
                        align="center"
                        mb={4}
                    >
                        <Heading
                            size="sm"
                            color="blue.900"
                        >
                            Recharge History
                        </Heading>

                        <Text
                            color="gray.500"
                            fontSize="xs"
                        >
                            Last 6 Months
                        </Text>
                    </Flex>

                    {rechargeHistory.length === 0 ? (

                        <Text
                            color="gray.500"
                            fontSize="sm"
                        >
                            No recharge history available.
                        </Text>

                    ) : (

                        <Box
                            overflowX="auto"
                            maxH="280px"
                            overflowY="auto"
                        >

                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: "12px"
                                }}
                            >

                                <thead>
                                    <tr>

                                        <th
                                            style={{
                                                textAlign: "left",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Date
                                        </th>

                                        <th
                                            style={{
                                                textAlign: "right",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Amount
                                        </th>

                                        <th
                                            style={{
                                                textAlign: "center",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Status
                                        </th>

                                    </tr>
                                </thead>

                                <tbody>

                                    {rechargeHistory
                                        .slice(0, 10)
                                        .map((item, index) => {

                                            const totalAmount =
                                                Number(
                                                    item.totalAmount || 0
                                                );

                                            const date =
                                                item.rechargeDate || "";

                                            return (
                                                <tr key={index}>

                                                    {/* Date */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        {date
                                                            ? new Date(
                                                                  date
                                                              ).toLocaleDateString(
                                                                  "en-US",
                                                                  {
                                                                      month: "short",
                                                                      day: "numeric"
                                                                  }
                                                              )
                                                            : "N/A"}
                                                    </td>

                                                    {/* Amount */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            textAlign: "right",
                                                            fontWeight: "bold",
                                                            color: "#16A34A",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        ৳{totalAmount.toFixed(2)}
                                                    </td>

                                                    {/* Status */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            textAlign: "center",
                                                            color:
                                                                item.orderStatus ===
                                                                "Completed"
                                                                    ? "#16A34A"
                                                                    : "#718096",
                                                            fontWeight: "600",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        {item.orderStatus || "N/A"}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </Box>
                    )}
                </Box>
            </SimpleGrid>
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