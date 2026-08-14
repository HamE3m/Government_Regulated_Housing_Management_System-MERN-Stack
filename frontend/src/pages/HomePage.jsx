import {
    Box,
    Button,
    Flex,
    Grid,
    Heading,
    HStack,
    Image,
    Input,
    Text,
    VStack
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";


const HomePage = () => {

    const navigate = useNavigate();


    // =========================================================
    // USER
    // =========================================================

    const [loggedInUser, setLoggedInUser] = useState(null);
    const [userType, setUserType] = useState(null);


    // =========================================================
    // APARTMENT LISTINGS
    // =========================================================

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);


    // =========================================================
    // EXPANDED LISTING
    // =========================================================

    const [expandedListing, setExpandedListing] = useState(null);


    // =========================================================
    // FILTERS
    // =========================================================

    const initialFilters = {
        name: "",

        minBedrooms: "",
        maxBedrooms: "",

        minBathrooms: "",
        maxBathrooms: "",

        minArea: "",
        maxArea: "",

        verificationStatus: "",

        minRent: "",
        maxRent: "",

        availableFrom: ""
    };


    const [filters, setFilters] = useState(initialFilters);


    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {

        checkLoggedInUser();

        fetchListings(initialFilters);

    }, []);


    // =========================================================
    // CHECK LOGGED IN USER
    // =========================================================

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


    // =========================================================
    // FETCH LISTINGS
    // =========================================================

    const fetchListings = async (filterValues) => {

        try {

            setLoading(true);

            const params = new URLSearchParams();


            // -------------------------------------------------
            // BUILDING NAME
            // -------------------------------------------------

            if (filterValues.name.trim() !== "") {

                params.append(
                    "name",
                    filterValues.name.trim()
                );

            }


            // -------------------------------------------------
            // BEDROOMS
            // -------------------------------------------------

            if (filterValues.minBedrooms !== "") {

                params.append(
                    "minBedrooms",
                    filterValues.minBedrooms
                );

            }


            if (filterValues.maxBedrooms !== "") {

                params.append(
                    "maxBedrooms",
                    filterValues.maxBedrooms
                );

            }


            // -------------------------------------------------
            // BATHROOMS
            // -------------------------------------------------

            if (filterValues.minBathrooms !== "") {

                params.append(
                    "minBathrooms",
                    filterValues.minBathrooms
                );

            }


            if (filterValues.maxBathrooms !== "") {

                params.append(
                    "maxBathrooms",
                    filterValues.maxBathrooms
                );

            }


            // -------------------------------------------------
            // AREA
            // -------------------------------------------------

            if (filterValues.minArea !== "") {

                params.append(
                    "minArea",
                    filterValues.minArea
                );

            }


            if (filterValues.maxArea !== "") {

                params.append(
                    "maxArea",
                    filterValues.maxArea
                );

            }


            // -------------------------------------------------
            // VERIFICATION STATUS
            // -------------------------------------------------

            if (
                filterValues.verificationStatus !== ""
            ) {

                params.append(
                    "verificationStatus",
                    filterValues.verificationStatus
                );

            }


            // -------------------------------------------------
            // RENT
            // -------------------------------------------------

            if (filterValues.minRent !== "") {

                params.append(
                    "minRent",
                    filterValues.minRent
                );

            }


            if (filterValues.maxRent !== "") {

                params.append(
                    "maxRent",
                    filterValues.maxRent
                );

            }


            // -------------------------------------------------
            // AVAILABLE FROM
            // -------------------------------------------------

            if (filterValues.availableFrom !== "") {

                params.append(
                    "availableFrom",
                    filterValues.availableFrom
                );

            }


            // -------------------------------------------------
            // API URL
            // -------------------------------------------------

            const queryString = params.toString();


            const url =
                queryString.length > 0
                    ? `http://localhost:5001/api/apartments/rental-listings?${queryString}`
                    : "http://localhost:5001/api/apartments/rental-listings";


            const response = await fetch(url);


            if (!response.ok) {

                throw new Error(
                    `HTTP error: ${response.status}`
                );

            }


            const data = await response.json();


            if (data.success) {

                setListings(
                    data.apartments || []
                );

            } else {

                setListings([]);

            }

        } catch (error) {

            console.error(
                "Error fetching apartment listings:",
                error
            );

            setListings([]);

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // APPLY FILTERS
    // =========================================================

    const applyFilters = () => {

        fetchListings(filters);

    };


    // =========================================================
    // CLEAR FILTERS
    // =========================================================

    const clearFilters = () => {

        setFilters(initialFilters);

        fetchListings(initialFilters);

    };


    // =========================================================
    // LOGOUT
    // =========================================================

    const logout = () => {

        localStorage.removeItem("landlord");
        localStorage.removeItem("tenant");
        localStorage.removeItem("auditor");

        setLoggedInUser(null);
        setUserType(null);

        navigate("/");

    };


    // =========================================================
    // DASHBOARD
    // =========================================================

    const goToDashboard = () => {

        if (userType === "landlord") {

            navigate("/LandlordDashboard");

        } else if (userType === "tenant") {

            navigate("/TenantDashboard");

        } else if (userType === "auditor") {

            navigate("/AuditorDashboard");

        }

    };


    // =========================================================
    // DATE FORMATTER
    // =========================================================

    const formatDate = (date) => {

        if (!date) {

            return "Available now";

        }


        return new Date(date).toLocaleDateString(
            "en-US",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    };


    // =========================================================
    // RANGE INPUT COMPONENT
    // =========================================================
    //
    // This is NOT a slider.
    //
    // Min and Max are placed side-by-side.
    //
    // =========================================================

    const RangeInput = ({
        label,
        minValue,
        maxValue,
        minPlaceholder = "Min",
        maxPlaceholder = "Max",
        onMinChange,
        onMaxChange
    }) => {

        return (

            <Box mb={6}>

                <Text
                    fontWeight="medium"
                    color="gray.700"
                    mb={2}
                >
                    {label}
                </Text>


                <HStack
                    gap={3}
                    width="100%"
                >

                    <Input
                        type="number"
                        placeholder={minPlaceholder}
                        value={minValue}
                        onChange={(e) =>
                            onMinChange(
                                e.target.value
                            )
                        }
                    />


                    <Input
                        type="number"
                        placeholder={maxPlaceholder}
                        value={maxValue}
                        onChange={(e) =>
                            onMaxChange(
                                e.target.value
                            )
                        }
                    />

                </HStack>

            </Box>

        );

    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <Box
            minH="100vh"
            bg="gray.100"
        >


            {/* ================================================= */}
            {/* NAVBAR */}
            {/* ================================================= */}

            <Flex
                bg="blue.900"
                color="white"
                px={{
                    base: 5,
                    md: 10
                }}
                py={5}
                align="center"
                justify="space-between"
                flexWrap="wrap"
                gap={4}
            >

                <Heading
                    size="lg"
                    cursor="pointer"
                    onClick={() => navigate("/")}
                >
                    Housing Portal
                </Heading>


                {!loggedInUser ? (

                    <HStack gap={3}>

                        <Button
                            bg="white"
                            color="blue.900"
                            onClick={() =>
                                navigate("/login")
                            }
                        >
                            Login
                        </Button>


                        <Button
                            bg="white"
                            color="blue.900"
                            onClick={() =>
                                navigate("/signup")
                            }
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
            {/* HERO */}
            {/* ================================================= */}

            <Box
                bg="blue.800"
                color="white"
                px={{
                    base: 5,
                    md: 10
                }}
                py={{
                    base: 12,
                    md: 16
                }}
                textAlign="center"
            >

                <Heading
                    size={{
                        base: "xl",
                        md: "2xl"
                    }}
                    mb={4}
                >
                    Find Your Next Home
                </Heading>


                <Text
                    fontSize={{
                        base: "md",
                        md: "lg"
                    }}
                    maxW="700px"
                    mx="auto"
                    color="blue.100"
                >
                    Browse apartments and find a home
                    that fits your needs.
                </Text>

            </Box>


            {/* ================================================= */}
            {/* MAIN CONTENT */}
            {/* ================================================= */}

            <Box
                maxW="1600px"
                mx="auto"
                p={{
                    base: 5,
                    md: 8
                }}
            >

                <Grid
                    templateColumns={{
                        base: "1fr",
                        lg: "280px 1fr"
                    }}
                    gap={8}
                    alignItems="start"
                >


                    {/* ================================================= */}
                    {/* FILTER SIDEBAR */}
                    {/* ================================================= */}

                    <Box
                        bg="white"
                        borderRadius="xl"
                        boxShadow="md"
                        p={6}
                        position={{
                            base: "relative",
                            lg: "sticky"
                        }}
                        top={{
                            lg: "20px"
                        }}
                        maxH={{
                            lg: "calc(100vh - 40px)"
                        }}
                        overflowY={{
                            lg: "auto"
                        }}
                    >

                        <Heading
                            size="md"
                            color="blue.900"
                            mb={6}
                        >
                            Search & Filter
                        </Heading>


                        {/* ================================================= */}
                        {/* BUILDING NAME */}
                        {/* ================================================= */}

                        <Box mb={6}>

                            <Text
                                fontWeight="medium"
                                color="gray.700"
                                mb={2}
                            >
                                Building Name
                            </Text>


                            <Input
                                placeholder="Search building..."
                                value={filters.name}
                                onChange={(e) => {

                                    setFilters({
                                        ...filters,
                                        name: e.target.value
                                    });

                                }}
                            />

                        </Box>


                        {/* ================================================= */}
                        {/* BEDROOMS */}
                        {/* ================================================= */}

                        <RangeInput
                            label="Bedrooms"
                            minValue={
                                filters.minBedrooms
                            }
                            maxValue={
                                filters.maxBedrooms
                            }
                            minPlaceholder="Min"
                            maxPlaceholder="Max"
                            onMinChange={(value) => {

                                setFilters({
                                    ...filters,
                                    minBedrooms: value
                                });

                            }}
                            onMaxChange={(value) => {

                                setFilters({
                                    ...filters,
                                    maxBedrooms: value
                                });

                            }}
                        />


                        {/* ================================================= */}
                        {/* BATHROOMS */}
                        {/* ================================================= */}

                        <RangeInput
                            label="Bathrooms"
                            minValue={
                                filters.minBathrooms
                            }
                            maxValue={
                                filters.maxBathrooms
                            }
                            minPlaceholder="Min"
                            maxPlaceholder="Max"
                            onMinChange={(value) => {

                                setFilters({
                                    ...filters,
                                    minBathrooms: value
                                });

                            }}
                            onMaxChange={(value) => {

                                setFilters({
                                    ...filters,
                                    maxBathrooms: value
                                });

                            }}
                        />


                        {/* ================================================= */}
                        {/* AREA */}
                        {/* ================================================= */}

                        <Box mb={6}>
                        <Text
                            fontWeight="medium"
                            color="gray.700"
                            mb={2}
                        >
                            Area (sq ft)
                        </Text>

                        <HStack gap={3}>
                            <Input
                                type="text"
                                inputMode="numeric"
                                placeholder="Min sq ft"
                                value={filters.minArea}
                                onChange={(e) => {
                                    setFilters({
                                        ...filters,
                                        minArea: e.target.value
                                    });
                                }}
                            />

                            <Input
                                type="text"
                                inputMode="numeric"
                                placeholder="Max sq ft"
                                value={filters.maxArea}
                                onChange={(e) => {
                                    setFilters({
                                        ...filters,
                                        maxArea: e.target.value
                                    });
                                }}
                            />
                        </HStack>
                        </Box>


                        {/* ================================================= */}
                        {/* VERIFICATION STATUS */}
                        {/* ================================================= */}

                        <Box mb={6}>

                            <Text
                                fontWeight="medium"
                                color="gray.700"
                                mb={2}
                            >
                                Verification Status
                            </Text>


                            <Box
                                as="select"
                                width="100%"
                                height="40px"
                                px={3}
                                border="1px solid"
                                borderColor="gray.300"
                                borderRadius="md"
                                bg="white"
                                value={
                                    filters.verificationStatus
                                }
                                onChange={(e) => {

                                    setFilters({
                                        ...filters,
                                        verificationStatus:
                                            e.target.value
                                    });

                                }}
                            >

                                <option value="">
                                    Any
                                </option>

                                <option value="verified">
                                    Verified
                                </option>

                                <option value="pending">
                                    Pending
                                </option>

                                <option value="rejected">
                                    Rejected
                                </option>

                            </Box>

                        </Box>


                        {/* ================================================= */}
                        {/* RENT */}
                        {/* ================================================= */}

                        <Box mb={6}>
                        <Text
                            fontWeight="medium"
                            color="gray.700"
                            mb={2}
                        >
                            Monthly Rent
                        </Text>

                        <HStack gap={3}>
                            <Input
                                type="text"
                                inputMode="numeric"
                                placeholder="Min ৳"
                                value={filters.minRent}
                                onChange={(e) => {
                                    setFilters({
                                        ...filters,
                                        minRent: e.target.value
                                    });
                                }}
                            />

                            <Input
                                type="text"
                                inputMode="numeric"
                                placeholder="Max ৳"
                                value={filters.maxRent}
                                onChange={(e) => {
                                    setFilters({
                                        ...filters,
                                        maxRent: e.target.value
                                    });
                                }}
                            />
                        </HStack>
                        </Box>


                        {/* ================================================= */}
                        {/* AVAILABLE FROM */}
                        {/* ================================================= */}

                        <Box mb={6}>

                            <Text
                                fontWeight="medium"
                                color="gray.700"
                                mb={2}
                            >
                                Available From
                            </Text>


                            <Input
                                type="date"
                                value={
                                    filters.availableFrom
                                }
                                onChange={(e) => {

                                    setFilters({
                                        ...filters,
                                        availableFrom:
                                            e.target.value
                                    });

                                }}
                            />

                        </Box>


                        {/* ================================================= */}
                        {/* FILTER BUTTONS */}
                        {/* ================================================= */}

                        <VStack
                            width="100%"
                            gap={3}
                        >

                            <Button
                                width="100%"
                                colorPalette="blue"
                                onClick={applyFilters}
                            >
                                Apply Filters
                            </Button>


                            <Button
                                width="100%"
                                variant="outline"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </Button>

                        </VStack>

                    </Box>


                    {/* ================================================= */}
                    {/* APARTMENT LISTINGS */}
                    {/* ================================================= */}

                    <Box>

                        <Flex
                            justify="space-between"
                            align="center"
                            mb={2}
                            flexWrap="wrap"
                            gap={3}
                        >

                            <Heading
                                color="blue.900"
                                size="lg"
                            >
                                Available Apartments
                            </Heading>


                            {!loading && (

                                <Text
                                    color="gray.500"
                                    fontSize="sm"
                                >
                                    {listings.length}{" "}
                                    {listings.length === 1
                                        ? "apartment"
                                        : "apartments"}{" "}
                                    found
                                </Text>

                            )}

                        </Flex>


                        <Text
                            color="gray.600"
                            mb={8}
                        >
                            Browse apartments currently
                            available for rent.
                        </Text>


                        {/* ================================================= */}
                        {/* LOADING */}
                        {/* ================================================= */}

                        {loading && (

                            <Box
                                bg="white"
                                p={12}
                                borderRadius="xl"
                                textAlign="center"
                                boxShadow="sm"
                            >

                                <Text
                                    color="gray.500"
                                >
                                    Loading apartments...
                                </Text>

                            </Box>

                        )}


                        {/* ================================================= */}
                        {/* NO RESULTS */}
                        {/* ================================================= */}

                        {!loading &&
                        listings.length === 0 && (

                            <Box
                                bg="white"
                                p={12}
                                borderRadius="xl"
                                textAlign="center"
                                boxShadow="sm"
                            >

                                <Text
                                    fontSize="lg"
                                    color="gray.600"
                                    mb={5}
                                >
                                    No apartments match
                                    your search criteria.
                                </Text>


                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear Filters
                                </Button>

                            </Box>

                        )}


                        {/* ================================================= */}
                        {/* APARTMENT GRID */}
                        {/* ================================================= */}

                        {!loading &&
                        listings.length > 0 && (

                            <Grid
                                templateColumns={{
                                    base: "1fr",
                                    md: "repeat(2, 1fr)",
                                    xl: "repeat(3, 1fr)"
                                }}
                                gap={6}
                            >

                                {listings.map(
                                    (apartment) => (

                                    <Box
                                        key={
                                            apartment._id
                                        }
                                        bg="white"
                                        borderRadius="xl"
                                        overflow="hidden"
                                        boxShadow="md"
                                        transition="all 0.2s"
                                        _hover={{
                                            transform:
                                                "translateY(-4px)",
                                            boxShadow:
                                                "xl"
                                        }}
                                    >

                                        {/* IMAGE */}

                                        {apartment.images &&
                                        apartment.images.length >
                                            0 ? (

                                            <Image
                                                src={
                                                    apartment
                                                        .images[0]
                                                        .startsWith(
                                                            "http"
                                                        )
                                                        ? apartment
                                                              .images[0]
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
                                                    No Image
                                                    Available
                                                </Text>

                                            </Flex>

                                        )}


                                        {/* CONTENT */}

                                        <Box p={6}>

                                            <Flex
                                                justify="space-between"
                                                align="center"
                                                mb={4}
                                                gap={3}
                                            >

                                                <Heading
                                                    size="md"
                                                    color="blue.900"
                                                >
                                                    Apartment{" "}
                                                    {
                                                        apartment.unit
                                                    }
                                                </Heading>


                                                <Box
                                                    bg="green.100"
                                                    color="green.700"
                                                    px={3}
                                                    py={1}
                                                    borderRadius="full"
                                                    fontSize="xs"
                                                    fontWeight="bold"
                                                >
                                                    Listed
                                                </Box>

                                            </Flex>


                                            {/* BUILDING */}

                                            {apartment.building && (

                                                <Box
                                                    bg="gray.50"
                                                    p={4}
                                                    borderRadius="lg"
                                                    mb={5}
                                                >

                                                    <Text
                                                        fontSize="xs"
                                                        color="gray.500"
                                                        mb={1}
                                                    >
                                                        Building
                                                    </Text>


                                                    <Text
                                                        fontWeight="bold"
                                                        color="blue.900"
                                                    >
                                                        {
                                                            apartment
                                                                .building
                                                                .name
                                                        }
                                                    </Text>

                                                </Box>

                                            )}


                                            {/* RENT */}

                                            <Text
                                                fontSize="2xl"
                                                fontWeight="bold"
                                                color="blue.700"
                                                mb={5}
                                            >

                                                ৳
                                                {Number(
                                                    apartment.rent
                                                ).toLocaleString()}


                                                <Text
                                                    as="span"
                                                    fontSize="sm"
                                                    fontWeight="normal"
                                                    color="gray.500"
                                                >
                                                    {" "}
                                                    / month
                                                </Text>

                                            </Text>


                                            {/* BASIC INFO */}

                                            <Grid
                                                templateColumns="repeat(3, 1fr)"
                                                gap={3}
                                                mb={5}
                                            >

                                                <Box>

                                                    <Text
                                                        fontSize="xs"
                                                        color="gray.500"
                                                    >
                                                        Bedrooms
                                                    </Text>

                                                    <Text
                                                        fontWeight="bold"
                                                    >
                                                        {
                                                            apartment.bedrooms
                                                        }
                                                    </Text>

                                                </Box>


                                                <Box>

                                                    <Text
                                                        fontSize="xs"
                                                        color="gray.500"
                                                    >
                                                        Bathrooms
                                                    </Text>

                                                    <Text
                                                        fontWeight="bold"
                                                    >
                                                        {
                                                            apartment.bathrooms
                                                        }
                                                    </Text>

                                                </Box>


                                                <Box>

                                                    <Text
                                                        fontSize="xs"
                                                        color="gray.500"
                                                    >
                                                        Area
                                                    </Text>

                                                    <Text
                                                        fontWeight="bold"
                                                    >
                                                        {
                                                            Number(
                                                                apartment.squareFeet
                                                            ).toLocaleString()
                                                        }
                                                    </Text>

                                                </Box>

                                            </Grid>


                                            {/* AVAILABLE FROM */}

                                            <Box
                                                bg="blue.50"
                                                p={3}
                                                borderRadius="md"
                                                mb={5}
                                            >

                                                <Text
                                                    fontSize="xs"
                                                    color="gray.500"
                                                >
                                                    Available From
                                                </Text>


                                                <Text
                                                    fontWeight="bold"
                                                    color="blue.800"
                                                >
                                                    {formatDate(
                                                        apartment.availableFrom
                                                    )}
                                                </Text>

                                            </Box>


                                            {/* DESCRIPTION */}

                                            {apartment.listingDescription && (

                                                <Text
                                                    color="gray.600"
                                                    fontSize="sm"
                                                    mb={5}
                                                    lineClamp={3}
                                                >
                                                    {
                                                        apartment.listingDescription
                                                    }
                                                </Text>

                                            )}


                                            {/* ================================================= */}
                                            {/* EXPANDED DETAILS */}
                                            {/* ================================================= */}

                                            {expandedListing ===
                                                apartment._id && (

                                                <Box
                                                    mt={5}
                                                    pt={5}
                                                    borderTop="1px solid"
                                                    borderColor="gray.200"
                                                >

                                                    {/* BUILDING */}

                                                    <Box
                                                        bg="blue.50"
                                                        p={5}
                                                        borderRadius="lg"
                                                        mb={5}
                                                    >

                                                        <Text
                                                            fontWeight="bold"
                                                            color="blue.900"
                                                            mb={4}
                                                        >
                                                            Building
                                                            Information
                                                        </Text>


                                                        <VStack
                                                            align="stretch"
                                                            gap={3}
                                                        >

                                                            <Box>

                                                                <Text
                                                                    fontSize="xs"
                                                                    color="gray.500"
                                                                >
                                                                    Building
                                                                    Name
                                                                </Text>

                                                                <Text
                                                                    fontWeight="bold"
                                                                >
                                                                    {
                                                                        apartment
                                                                            .building
                                                                            ?.name
                                                                    }
                                                                </Text>

                                                            </Box>


                                                            <Box>

                                                                <Text
                                                                    fontSize="xs"
                                                                    color="gray.500"
                                                                >
                                                                    Address
                                                                </Text>

                                                                <Text>
                                                                    {
                                                                        apartment
                                                                            .building
                                                                            ?.address
                                                                    }
                                                                </Text>

                                                            </Box>


                                                            <Box>

                                                                <Text
                                                                    fontSize="xs"
                                                                    color="gray.500"
                                                                >
                                                                    Verification
                                                                    Status
                                                                </Text>

                                                                <Text
                                                                    fontWeight="bold"
                                                                    textTransform="capitalize"
                                                                >
                                                                    {
                                                                        apartment
                                                                            .building
                                                                            ?.verificationStatus ||
                                                                        "Unknown"
                                                                    }
                                                                </Text>

                                                            </Box>

                                                        </VStack>

                                                    </Box>


                                                    {/* APARTMENT DETAILS */}

                                                    <Box
                                                        bg="gray.50"
                                                        p={5}
                                                        borderRadius="lg"
                                                        mb={5}
                                                    >

                                                        <Text
                                                            fontWeight="bold"
                                                            color="blue.900"
                                                            mb={4}
                                                        >
                                                            Apartment
                                                            Details
                                                        </Text>


                                                        <VStack
                                                            align="stretch"
                                                            gap={3}
                                                        >

                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Unit
                                                                </Text>

                                                                <Text fontWeight="medium">
                                                                    {
                                                                        apartment.unit
                                                                    }
                                                                </Text>
                                                            </Flex>


                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Floor
                                                                </Text>

                                                                <Text fontWeight="medium">
                                                                    {
                                                                        apartment.floor
                                                                    }
                                                                </Text>
                                                            </Flex>


                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Bedrooms
                                                                </Text>

                                                                <Text fontWeight="medium">
                                                                    {
                                                                        apartment.bedrooms
                                                                    }
                                                                </Text>
                                                            </Flex>


                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Bathrooms
                                                                </Text>

                                                                <Text fontWeight="medium">
                                                                    {
                                                                        apartment.bathrooms
                                                                    }
                                                                </Text>
                                                            </Flex>


                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Area
                                                                </Text>

                                                                <Text fontWeight="medium">
                                                                    {
                                                                        Number(
                                                                            apartment.squareFeet
                                                                        ).toLocaleString()
                                                                    }{" "}
                                                                    sq ft
                                                                </Text>
                                                            </Flex>


                                                            <Flex
                                                                justify="space-between"
                                                            >
                                                                <Text color="gray.500">
                                                                    Monthly
                                                                    Rent
                                                                </Text>

                                                                <Text
                                                                    fontWeight="bold"
                                                                    color="green.600"
                                                                >
                                                                    ৳
                                                                    {Number(
                                                                        apartment.rent
                                                                    ).toLocaleString()}
                                                                </Text>
                                                            </Flex>

                                                        </VStack>

                                                    </Box>


                                                    <Button
                                                        width="100%"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setExpandedListing(
                                                                null
                                                            )
                                                        }
                                                    >
                                                        View Less
                                                    </Button>

                                                </Box>

                                            )}


                                            {/* VIEW MORE */}

                                            {expandedListing !==
                                                apartment._id && (

                                                <Button
                                                    width="100%"
                                                    colorPalette="blue"
                                                    onClick={() =>
                                                        setExpandedListing(
                                                            apartment._id
                                                        )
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

                </Grid>

            </Box>

        </Box>

    );

};


export default HomePage;  