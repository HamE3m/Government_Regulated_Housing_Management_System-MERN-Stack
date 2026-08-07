import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Link,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    accountType: "tenant",
    first_name: "",
    last_name: "",
    nid: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (formData.nid.length !== 10) {
      toast.error("NID must be exactly 10 digits.");
      return;
    }

    const apiEndpoints = {
      tenant: "http://localhost:5001/api/tenants",
      landlord: "http://localhost:5001/api/landlords",
      auditor: "http://localhost:5001/api/auditors",
    };

    const endpoint = apiEndpoints[formData.accountType];

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          nid: formData.nid,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success("Account created successfully!");

        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        toast.error(data.message || "Unable to create account.");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.message ||
          "An error occurred while signing up."
      );
    }
  };

  return (
    <>
      <Toaster position="top-center" />

      <Flex
        minH="100vh"
        align="center"
        justify="center"
        bgGradient="linear(to-br, blue.900, blue.700)"
        p={6}
      >
        <Box
          bg="white"
          w="100%"
          maxW="700px"
          p={10}
          borderRadius="2xl"
          boxShadow="2xl"
        >
          <VStack spacing={7} align="stretch">
            <Box textAlign="center">
              <Heading
                color="blue.900"
                size="xl"
                mb={2}
              >
                Housing Management System
              </Heading>

              <Text color="gray.600">
                Register a New Account
              </Text>
            </Box>

            <form onSubmit={handleSubmit}>
              <VStack spacing={5} align="stretch">
                {/* Account Type */}

                <Box>
                  <Text
                    mb={2}
                    fontWeight="semibold"
                    color="gray.700"
                  >
                    Account Type
                  </Text>

                  <Box
                    as="select"
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleInputChange}
                    w="100%"
                    h="48px"
                    px={4}
                    border="1px solid"
                    borderColor="gray.300"
                    borderRadius="md"
                    bg="white"
                  >
                    <option value="tenant">
                      Tenant
                    </option>

                    <option value="landlord">
                      Landlord
                    </option>

                    <option value="auditor">
                      Auditor
                    </option>
                  </Box>
                </Box>

                {/* Name */}

                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  spacing={5}
                >
                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      First Name
                    </Text>

                    <Input
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      placeholder="First Name"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>

                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Last Name
                    </Text>

                    <Input
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleInputChange}
                      placeholder="Last Name"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>
                </SimpleGrid>

                {/* NID & Phone */}

                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  spacing={5}
                >
                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      NID
                    </Text>

                    <Input
                      name="nid"
                      value={formData.nid}
                      onChange={handleInputChange}
                      placeholder="10-digit NID"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>

                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Phone Number
                    </Text>

                    <Input
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Phone Number"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>
                </SimpleGrid>

                {/* Email */}

                <Box>
                  <Text
                    mb={2}
                    fontWeight="semibold"
                    color="gray.700"
                  >
                    Email
                  </Text>

                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email Address"
                    focusBorderColor="blue.700"
                    size="lg"
                    required
                  />
                </Box>

                {/* Password */}

                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  spacing={5}
                >
                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Password
                    </Text>

                    <Input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Password"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>

                  <Box>
                    <Text
                      mb={2}
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Confirm Password
                    </Text>

                    <Input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm Password"
                      focusBorderColor="blue.700"
                      size="lg"
                      required
                    />
                  </Box>
                </SimpleGrid>

                {/* Button */}

                <Button
                  type="submit"
                  bg="blue.900"
                  color="white"
                  size="lg"
                  mt={3}
                  _hover={{
                    bg: "blue.800",
                  }}
                >
                  Create Account
                </Button>

                <Text
                  textAlign="center"
                  color="gray.600"
                >
                  Already have an account?{" "}
                  <Link
                    as={RouterLink}
                    to="/login"
                    color="blue.700"
                    fontWeight="bold"
                  >
                    Login
                  </Link>
                </Text>
              </VStack>
            </form>
          </VStack>
        </Box>
      </Flex>
    </>
  );
};

export default Signup;