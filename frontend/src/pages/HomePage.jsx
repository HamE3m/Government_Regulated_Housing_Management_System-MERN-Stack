import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Image,
  Text,
  VStack,
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";


const HomePage = () => {
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [loggedInUser, setLoggedInUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [expandedListing, setExpandedListing] = useState(null);


  // =====================================================
  // CHECK LOGIN
  // =====================================================

  useEffect(() => {
    checkLoggedInUser();
    fetchListings();
  }, []);


  const checkLoggedInUser = () => {

    const landlord = localStorage.getItem("landlord");

    if (landlord) {
      setLoggedInUser(JSON.parse(landlord));
      setUserType("landlord");
      return;
    }


    const tenant = localStorage.getItem("tenant");

    if (tenant) {
      setLoggedInUser(JSON.parse(tenant));
      setUserType("tenant");
      return;
    }


    const auditor = localStorage.getItem("auditor");

    if (auditor) {
      setLoggedInUser(JSON.parse(auditor));
      setUserType("auditor");
      return;
    }


    setLoggedInUser(null);
    setUserType(null);
  };


  // =====================================================
  // FETCH RENTAL LISTINGS
  // =====================================================

  const fetchListings = async () => {

    try {

      const response = await fetch(
        "http://localhost:5001/api/apartments/rental-listings"
      );

      const data = await response.json();

      if (data.success) {
        setListings(data.apartments);
      }

    } catch (error) {

      console.error("Error fetching listings:", error);

    } finally {

      setLoading(false);

    }
  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {

    localStorage.removeItem("landlord");
    localStorage.removeItem("tenant");
    localStorage.removeItem("auditor");

    setLoggedInUser(null);
    setUserType(null);

    navigate("/");
  };


  // =====================================================
  // DASHBOARD NAVIGATION
  // =====================================================

  const goToDashboard = () => {

    if (userType === "landlord") {
      navigate("/LandlordDashboard");
    }

    else if (userType === "tenant") {
      navigate("/TenantDashboard");
    }

    else if (userType === "auditor") {
      navigate("/AuditorDashboard");
    }
  };


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {

    if (!date) {
      return "Available now";
    }

    const availabilityDate = new Date(date);

    return availabilityDate.toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric"
      }
    );
  };


  // =====================================================
  // RENDER
  // =====================================================

  return (
    <Box
      bg="gray.100"
      minH="100vh"
    >

      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

      <Flex
        bg="blue.900"
        color="white"
        px={{ base: 5, md: 10 }}
        py={5}
        align="center"
        justify="space-between"
        boxShadow="md"
        flexWrap="wrap"
        gap={4}
      >

        {/* Logo / Website Name */}

        <Heading
          size="lg"
          cursor="pointer"
          onClick={() => navigate("/")}
        >
          Housing Portal
        </Heading>


        {/* Navigation */}

        {!loggedInUser ? (

          <HStack gap={3}>

            <Button
              colorPalette="blue"
              bg="white"
              color="blue.900"
              onClick={() => navigate("/login")}
            >
              Login
            </Button>

            <Button
              colorPalette="blue"
              bg="white"
              color="blue.900"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </Button>

          </HStack>

        ) : (

          <HStack
            gap={3}
            flexWrap="wrap"
          >

            <Button
              colorPalette="blue"
              bg="white"
              color="blue.900"
              onClick={goToDashboard}
            >
              Dashboard
            </Button>

            <Button
              colorPalette="red"
              onClick={logout}
            >
              Logout
            </Button>

          </HStack>

        )}

      </Flex>


      {/* ================================================= */}
      {/* HERO SECTION */}
      {/* ================================================= */}

      <Box
        bg="blue.800"
        color="white"
        px={{ base: 5, md: 10 }}
        py={{ base: 12, md: 20 }}
        textAlign="center"
      >

        <Heading
          size={{ base: "xl", md: "2xl" }}
          mb={4}
        >
          Find Your Next Home
        </Heading>

        <Text
          fontSize={{ base: "md", md: "lg" }}
          maxW="700px"
          mx="auto"
          color="blue.100"
        >
          Browse apartments available for rent and find
          a home that fits your needs.
        </Text>

      </Box>


      {/* ================================================= */}
      {/* LISTINGS */}
      {/* ================================================= */}

      <Box
        maxW="1400px"
        mx="auto"
        p={{ base: 5, md: 10 }}
      >

        <Heading
          color="blue.900"
          mb={2}
        >
          Available Apartments
        </Heading>

        <Text
          color="gray.600"
          mb={8}
        >
          Browse apartments currently listed for rent.
        </Text>


        {/* Loading */}

        {loading && (

          <Box
            bg="white"
            p={10}
            borderRadius="xl"
            textAlign="center"
            boxShadow="md"
          >
            <Text>
              Loading listings...
            </Text>
          </Box>

        )}


        {/* No listings */}

        {!loading && listings.length === 0 && (

          <Box
            bg="white"
            p={10}
            borderRadius="xl"
            textAlign="center"
            boxShadow="md"
          >
            <Text
              fontSize="lg"
              color="gray.600"
            >
              No apartments are currently listed.
            </Text>
          </Box>

        )}


        {/* Listings */}

        {!loading && listings.length > 0 && (

          <Grid
            templateColumns={{
              base: "1fr",
              md: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)"
            }}
            gap={6}
          >

            {listings.map((apartment) => (

              <Box
                key={apartment._id}
                bg="white"
                borderRadius="xl"
                overflow="hidden"
                boxShadow="lg"
                transition="0.2s"
                _hover={{
                  transform: "translateY(-4px)",
                  boxShadow: "xl"
                }}
              >

                {/* ============================= */}
                {/* IMAGE */}
                {/* ============================= */}

                {apartment.images &&
                apartment.images.length > 0 ? (

                  <Image
                    src={
                      apartment.images[0].startsWith("http")
                        ? apartment.images[0]
                        : `http://localhost:5001/uploads/${apartment.images[0]}`
                    }
                    alt={`Apartment ${apartment.unit}`}
                    width="100%"
                    height="220px"
                    objectFit="cover"
                  />

                ) : (

                  <Flex
                    width="100%"
                    height="220px"
                    bg="gray.200"
                    align="center"
                    justify="center"
                  >

                    <Text
                      color="gray.500"
                    >
                      No Image Available
                    </Text>

                  </Flex>

                )}


                {/* ============================= */}
                {/* DETAILS */}
                {/* ============================= */}

                <Box p={6}>

                  <Flex
                    justify="space-between"
                    align="center"
                    mb={3}
                  >

                    <Heading
                      size="md"
                      color="blue.900"
                    >
                      Apartment {apartment.unit}
                    </Heading>

                    <Box
                      bg="green.100"
                      color="green.700"
                      px={3}
                      py={1}
                      borderRadius="full"
                      fontSize="sm"
                      fontWeight="bold"
                    >
                      Listed
                    </Box>

                  </Flex>

                  {/* Building */}

                  {apartment.building && (

                    <Box
                      bg="gray.50"
                      p={4}
                      borderRadius="lg"
                      mb={5}
                    >

                      <Text
                        fontSize="sm"
                        color="gray.500"
                        mb={1}
                      >
                        Building
                      </Text>

                      <Text
                        fontWeight="bold"
                        color="blue.900"
                      >
                        {apartment.building.name || "Building information unavailable"}
                      </Text>

                    </Box>

                  )}

                  {/* Rent */}

                  <Text
                    fontSize="2xl"
                    fontWeight="bold"
                    color="blue.700"
                    mb={4}
                  >
                    ৳{Number(apartment.rent).toLocaleString()}
                    <Text
                      as="span"
                      fontSize="sm"
                      fontWeight="normal"
                      color="gray.500"
                    >
                      {" "} / month
                    </Text>
                  </Text>


                  {/* Apartment Information */}

                  <HStack
                    gap={5}
                    mb={5}
                    flexWrap="wrap"
                  >

                    <Box>
                      <Text
                        fontSize="sm"
                        color="gray.500"
                      >
                        Bedrooms
                      </Text>

                      <Text fontWeight="bold">
                        {apartment.bedrooms}
                      </Text>
                    </Box>


                    <Box>
                      <Text
                        fontSize="sm"
                        color="gray.500"
                      >
                        Bathrooms
                      </Text>

                      <Text fontWeight="bold">
                        {apartment.bathrooms}
                      </Text>
                    </Box>


                    <Box>
                      <Text
                        fontSize="sm"
                        color="gray.500"
                      >
                        Size
                      </Text>

                      <Text fontWeight="bold">
                        {apartment.squareFeet} sq ft
                      </Text>
                    </Box>

                  </HStack>


                  {/* Availability */}

                  <Box
                    bg="blue.50"
                    p={3}
                    borderRadius="md"
                    mb={4}
                  >

                    <Text
                      fontSize="sm"
                      color="gray.500"
                    >
                      Available From
                    </Text>

                    <Text
                      fontWeight="bold"
                      color="blue.800"
                    >
                      {formatDate(apartment.availableFrom)}
                    </Text>

                  </Box>


{/* Description */}

{apartment.listingDescription && (
  <Text
    color="gray.600"
    fontSize="sm"
    mb={5}
    lineClamp={3}
  >
    {apartment.listingDescription}
  </Text>
)}


{/* Expanded Information */}

{expandedListing === apartment._id && (

  <Box
    mt={5}
    pt={5}
    borderTop="1px solid"
    borderColor="gray.200"
  >

    <Heading
      size="sm"
      color="blue.900"
      mb={5}
    >
      More Information
    </Heading>


    {/* ============================= */}
    {/* BUILDING INFORMATION */}
    {/* ============================= */}

    <Box
      bg="blue.50"
      p={5}
      borderRadius="lg"
      mb={5}
    >

      <Text
        fontWeight="bold"
        color="blue.900"
        fontSize="md"
        mb={4}
      >
        Building Information
      </Text>


      <VStack
        align="stretch"
        gap={3}
      >

        <Box>
          <Text
            fontSize="sm"
            color="gray.500"
          >
            Building Name
          </Text>

          <Text
            fontWeight="bold"
            color="gray.800"
          >
            {apartment.building?.name || "N/A"}
          </Text>
        </Box>


        <Box>
          <Text
            fontSize="sm"
            color="gray.500"
          >
            Address
          </Text>

          <Text
            fontWeight="medium"
            color="gray.800"
          >
            {apartment.building?.address || "N/A"}
          </Text>
        </Box>


        <Flex
          justify="space-between"
          gap={4}
        >

          <Box>
            <Text
              fontSize="sm"
              color="gray.500"
            >
              Holding Number
            </Text>

            <Text fontWeight="medium">
              {apartment.building?.holdingNumber || "N/A"}
            </Text>
          </Box>


          <Box textAlign="right">
            <Text
              fontSize="sm"
              color="gray.500"
            >
              Total Apartments
            </Text>

            <Text fontWeight="medium">
              {apartment.building?.total_apartments || "N/A"}
            </Text>
          </Box>

        </Flex>


        <Box>
          <Text
            fontSize="sm"
            color="gray.500"
          >
            Verification Status
          </Text>

          <Text
            fontWeight="bold"
            textTransform="capitalize"
            color={
              apartment.building?.verificationStatus === "verified"
                ? "green.600"
                : apartment.building?.verificationStatus === "rejected"
                ? "red.600"
                : "orange.600"
            }
          >
            {apartment.building?.verificationStatus || "N/A"}
          </Text>
        </Box>

      </VStack>

    </Box>


    {/* ============================= */}
    {/* APARTMENT DETAILS */}
    {/* ============================= */}

    <Box
      bg="gray.50"
      p={5}
      borderRadius="lg"
      mb={5}
    >

      <Text
        fontWeight="bold"
        color="blue.900"
        fontSize="md"
        mb={4}
      >
        Apartment Details
      </Text>


      <VStack
        align="stretch"
        gap={3}
      >

        <Flex justify="space-between">
          <Text color="gray.500">
            Unit
          </Text>

          <Text fontWeight="medium">
            {apartment.unit || "N/A"}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Floor
          </Text>

          <Text fontWeight="medium">
            {apartment.floor || "N/A"}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Bedrooms
          </Text>

          <Text fontWeight="medium">
            {apartment.bedrooms || "N/A"}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Bathrooms
          </Text>

          <Text fontWeight="medium">
            {apartment.bathrooms || "N/A"}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Area
          </Text>

          <Text fontWeight="medium">
            {apartment.squareFeet
              ? `${apartment.squareFeet} sq ft`
              : "N/A"}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Monthly Rent
          </Text>

          <Text
            fontWeight="bold"
            color="green.600"
          >
            ৳{Number(apartment.rent || 0).toLocaleString()}
          </Text>
        </Flex>


        <Flex justify="space-between">
          <Text color="gray.500">
            Available From
          </Text>

          <Text fontWeight="medium">
            {formatDate(apartment.availableFrom)}
          </Text>
        </Flex>

      </VStack>

    </Box>


    {/* ============================= */}
    {/* LISTING DESCRIPTION */}
    {/* ============================= */}

    <Box
      bg="gray.50"
      p={5}
      borderRadius="lg"
      mb={5}
    >

      <Text
        fontWeight="bold"
        color="blue.900"
        fontSize="md"
        mb={3}
      >
        Listing Description
      </Text>

      <Text
        color="gray.600"
        fontSize="sm"
      >
        {apartment.listingDescription ||
          "No description provided by the landlord."}
      </Text>

    </Box>


    {/* ============================= */}
    {/* VIEW LESS */}
    {/* ============================= */}

    <Button
      width="100%"
      colorPalette="gray"
      onClick={() => setExpandedListing(null)}
    >
      View Less
    </Button>

  </Box>

)}


{/* ============================= */}
{/* VIEW MORE */}
{/* ============================= */}

{expandedListing !== apartment._id && (

  <Button
    width="100%"
    colorPalette="blue"
    onClick={() =>
      setExpandedListing(apartment._id)
    }
  >
    View More
  </Button>

)}

                </Box>

              </Box>

            ))}

          </Grid>

        )}

      </Box>

    </Box>
  );
};


export default HomePage;