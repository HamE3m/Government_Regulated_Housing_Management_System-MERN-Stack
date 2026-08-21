import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const AuditorDashboard = () => {
  const navigate = useNavigate();

  const [auditor, setAuditor] = useState(null);
  const [pendingBuildings, setPendingBuildings] = useState([]);
  const [allBuildings, setAllBuildings] = useState([]);
  
  const [inspectionBuilding, setInspectionBuilding] = useState("");
  const [inspectionDate, setInspectionDate] = useState("");

  useEffect(() => {
    const data = localStorage.getItem("auditor");

    if (!data) {
      navigate("/login");
      return;
    }

    setAuditor(JSON.parse(data));
    fetchPendingBuildings();
    fetchAllBuildings()
  }, [navigate]);

  const fetchPendingBuildings = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/auditors/pending_buildings"
      );

      const data = await response.json();

      if (data.success) {
        setPendingBuildings(data.buildings);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const updateVerification = async (buildingId, status) => {
    try {
      const response = await fetch(
        `http://localhost:5001/api/auditors/verify_building/${buildingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setPendingBuildings((prev) =>
          prev.filter((b) => b._id !== buildingId)
        );

        alert("Verification updated successfully!");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong.");
    }
  };

  const fetchAllBuildings = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/inspections/buildings"
      );

      const data = await response.json();

      if (data.success) {
        setAllBuildings(data.buildings);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const scheduleInspection = async () => {
  if (!inspectionBuilding || !inspectionDate) {
    alert("Please select a building and inspection date.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5001/api/inspections",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          buildingId: inspectionBuilding,
          auditorId: auditor._id,
          inspectionDate,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      alert(data.message || "Failed to schedule inspection.");
      return;
    }

    alert("Inspection scheduled successfully!");

    setInspectionBuilding("");
    setInspectionDate("");

    fetchAllBuildings();
  } catch (error) {
    console.error(error);
    alert("Something went wrong.");
  }
};

  const logout = () => {
    localStorage.removeItem("auditor");
    navigate("/login");
  };

  if (!auditor) return null;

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
        Auditor Dashboard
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

    <Box maxW="1400px" mx="auto" p={8}>

      {/* ================= Auditor Profile ================= */}

      <Box
        bg="white"
        p={8}
        borderRadius="xl"
        boxShadow="lg"
        mb={8}
      >
        <Heading
          size="md"
          color="blue.900"
          mb={6}
        >
          Auditor Profile
        </Heading>

        <Flex
          wrap="wrap"
          justify="space-between"
          gap={6}
        >
          <Box>
            <Text color="gray.500">
              Name
            </Text>

            <Text
              fontWeight="bold"
              fontSize="lg"
            >
              {auditor.first_name} {auditor.last_name}
            </Text>
          </Box>

          <Box>
            <Text color="gray.500">
              Email
            </Text>

            <Text fontSize="lg">
              {auditor.email}
            </Text>
          </Box>

          <Box>
            <Text color="gray.500">
              Phone
            </Text>

            <Text fontSize="lg">
              {auditor.phone}
            </Text>
          </Box>

          <Box>
            <Text color="gray.500">
              NID
            </Text>

            <Text fontSize="lg">
              {auditor.nid}
            </Text>
          </Box>
        </Flex>
      </Box>

      <Box mt={10}>

        <Heading
          color="blue.900"
          mb={2}
        >
          Building Inspections
        </Heading>

        <Text
          color="gray.600"
          mb={6}
        >
          Select a building and schedule an inspection.
          The landlord will receive an inspection notice.
        </Text>

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="lg"
        >

          <Heading
            size="md"
            color="blue.900"
            mb={6}
          >
            Schedule Inspection
          </Heading>

          <Flex
            gap={5}
            wrap="wrap"
            align="end"
          >

            {/* Building */}

            <Box flex="1" minW="250px">

              <Text
                fontWeight="semibold"
                mb={2}
              >
                Select Building
              </Text>

              <Box
                as="select"
                value={inspectionBuilding}
                onChange={(e) =>
                  setInspectionBuilding(e.target.value)
                }
                w="100%"
                h="40px"
                px={3}
                borderRadius="md"
                border="1px solid"
                borderColor="gray.300"
                bg="white"
              >

                <option value="">
                  Select a building
                </option>

                {allBuildings.map((building) => (
                  <option
                    key={building._id}
                    value={building._id}
                  >
                    {building.name}
                  </option>
                ))}

              </Box>

            </Box>

            {/* Date */}

            <Box flex="1" minW="220px">

              <Text
                fontWeight="semibold"
                mb={2}
              >
                Inspection Date
              </Text>

              <input
                type="datetime-local"
                value={inspectionDate}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) =>
                  setInspectionDate(e.target.value)
                }
                style={{
                  width: "100%",
                  height: "40px",
                  padding: "0 12px",
                  border: "1px solid #CBD5E0",
                  borderRadius: "6px",
                }}
              />

            </Box>

            <Button
              colorPalette="blue"
              onClick={scheduleInspection}
            >
              Schedule Inspection
            </Button>

          </Flex>

        </Box>

      </Box>

      {/* ================= Pending Requests ================= */}

      <Heading
        color="blue.900"
        mb={2}
      >
        Pending Building Verifications
      </Heading>

      <Text
        color="gray.600"
        mb={6}
      >
        Buildings waiting for approval.
      </Text>

      {pendingBuildings.length === 0 ? (
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
        >
          <Text>No pending requests.</Text>
        </Box>
      ) : (
        pendingBuildings.map((building) => (
          <Box
            key={building._id}
            bg="white"
            borderRadius="xl"
            boxShadow="lg"
            p={6}
            mb={6}
            borderLeft="6px solid"
            borderColor="orange.400"
          >
            <Flex
              justify="space-between"
              align="center"
              mb={5}
            >
              <Heading
                size="md"
                color="blue.900"
              >
                {building.name}
              </Heading>

              <Box
                bg="orange.100"
                color="orange.700"
                px={4}
                py={1}
                borderRadius="full"
                fontWeight="bold"
              >
                Pending
              </Box>
            </Flex>

            <Flex
              wrap="wrap"
              gap={8}
              mb={6}
            >
              <Box>
                <Text
                  color="gray.500"
                  fontSize="sm"
                >
                  Address
                </Text>

                <Text>{building.address}</Text>
              </Box>

              <Box>
                <Text
                  color="gray.500"
                  fontSize="sm"
                >
                  Holding Number
                </Text>

                <Text>
                  {building.holdingNumber}
                </Text>
              </Box>

              <Box>
                <Text
                  color="gray.500"
                  fontSize="sm"
                >
                  Apartments
                </Text>

                <Text>
                  {building.total_apartments}
                </Text>
              </Box>

              {building.owner && (
                <Box>
                  <Text
                    color="gray.500"
                    fontSize="sm"
                  >
                    Owner
                  </Text>

                  <Text>
                    {building.owner.first_name}{" "}
                    {building.owner.last_name}
                  </Text>
                </Box>
              )}
            </Flex>

            <HStack gap={4} flexWrap="wrap">

              {building.legalDocument ? (
                <Button
                  colorPalette="blue"
                  onClick={() =>
                    window.open(
                      `http://localhost:5001/uploads/${building.legalDocument}`,
                      "_blank"
                    )
                  }
                >
                  View Document
                </Button>
              ) : (
                <Button isDisabled>
                  No Document
                </Button>
              )}

              <Button
                colorPalette="green"
                onClick={() =>
                  updateVerification(
                    building._id,
                    "verified"
                  )
                }
              >
                Verify
              </Button>

              <Button
                colorPalette="red"
                onClick={() =>
                  updateVerification(
                    building._id,
                    "rejected"
                  )
                }
              >
                Reject
              </Button>

            </HStack>

          </Box>
        ))
      )}

    </Box>

  </Box>
);
};

export default AuditorDashboard;