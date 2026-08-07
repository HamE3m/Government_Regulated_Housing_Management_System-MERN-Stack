import {Box,Button,Flex,Heading,Text,VStack,HStack,} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

const AuditorDashboard = () => {
  const navigate = useNavigate();

  const [auditor, setAuditor] = useState(null);
  const [pendingBuildings, setPendingBuildings] = useState([]);

  useEffect(() => {
    const data = localStorage.getItem("auditor");
    if (!data) {
      navigate("/login");
      return;
    }
    setAuditor(JSON.parse(data));
    fetchPendingBuildings();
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
    const response = await fetch(`http://localhost:5001/api/auditors/verify_building/${buildingId}`,
      {
      method: "PUT",
      headers: {"Content-Type": "application/json",},
      body: JSON.stringify({status,}),
      });

    const data = await response.json();
      if (data.success) {
        setPendingBuildings((prevBuildings) =>
          prevBuildings.filter((building) => building._id !== buildingId)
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


  const logout = () => {
    localStorage.removeItem("auditor");
    navigate("/login");
  };

  if (!auditor) return null;
  return (
    <Flex
      direction="column"
      bg="gray.100"
      minH="100vh"
      p={8}
      gap={8}
      align="center"
    >
      <Box
        bg="white"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
        w="700px"
      >
        <Heading mb={6}>Auditor Profile</Heading>
        <VStack align="start" gap={3}>
          <Text>
            <strong>Name:</strong>{" "}
            {auditor.first_name} {auditor.last_name}
          </Text>

          <Text>
            <strong>Email:</strong> {auditor.email}
          </Text>

          <Text>
            <strong>Phone:</strong> {auditor.phone}
          </Text>

          <Text>
            <strong>NID:</strong> {auditor.nid}
          </Text>
          <Button
            mt={5}
            colorScheme="red"
            onClick={logout}
          >
            Logout
          </Button>
        </VStack>
      </Box>
      <Box
        bg="white"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
        w="900px"
      >
        <Heading mb={6}>Pending Building Verifications</Heading>
        {pendingBuildings.length === 0 ? (
          <Text>No buildings pending verification.</Text>
        ) : (
          pendingBuildings.map((building) => (
            <Box
              key={building._id}
              border="1px solid #ddd"
              borderRadius="10px"
              p={5}
              mb={5}
            >
              <Heading size="md" mb={3}>
                {building.name}
              </Heading>
              <Text>
                <strong>Address:</strong> {building.address}
              </Text>
              <Text>
                <strong>Holding Number:</strong>{" "}
                {building.holdingNumber}
              </Text>
              <Text>
                <strong>Total Apartments:</strong>{" "}
                {building.total_apartments}
              </Text>
              <Text>
                <strong>Status:</strong>{" "}
                {building.verificationStatus}
              </Text>
              {building.owner && (
                <Text>
                  <strong>Owner:</strong>{" "}
                  {building.owner.first_name}{" "}
                  {building.owner.last_name}
                </Text>
              )}
              <HStack mt={5} gap={3}>
                {building.legalDocument ? (
                  <Button
                    colorScheme="blue"
                    onClick={() =>window.open(`http://localhost:5001/uploads/${building.legalDocument}`,"_blank")}
                  >
                    View Document
                  </Button>
                ) : (
                  <Button isDisabled>
                    No Document
                  </Button>
                )}
                <Button
                  colorScheme="green"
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
                  colorScheme="red"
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
    </Flex>
  );
};

export default AuditorDashboard;