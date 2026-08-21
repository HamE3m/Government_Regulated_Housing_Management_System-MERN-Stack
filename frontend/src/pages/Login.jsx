import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Link,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "tenant",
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

    const apiEndpoints = {
      tenant: "http://localhost:5001/api/tenants/login",
      landlord: "http://localhost:5001/api/landlords/login",
      auditor: "http://localhost:5001/api/auditors/login",
    };

    const endpoint = apiEndpoints[formData.role];

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (formData.role === "tenant") {
          localStorage.setItem("tenant", JSON.stringify(data.tenant));
        } else if (formData.role === "landlord") {
          localStorage.setItem("landlord", JSON.stringify(data.landlord));
        } else if (formData.role === "auditor") {
          localStorage.setItem("auditor", JSON.stringify(data.auditor));
        }

        toast.success("Login successful!");

        setTimeout(() => {
          if (formData.role === "tenant") {
            navigate("/TenantDashboard");
          } else if (formData.role === "landlord") {
            navigate("/LandlordDashboard");
          } else {
            navigate("/AuditorDashboard");
          }
        }, 600);
      } else {
        toast.error(data.message || "Invalid email or password.");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.message ||
          "An error occurred while logging in. Please try again."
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
          maxW="450px"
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
                Login to your Account
              </Text>
            </Box>

            <form onSubmit={handleSubmit}>
              <VStack spacing={5} align="stretch">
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
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    focusBorderColor="blue.700"
                    size="lg"
                    required
                  />
                </Box>
                {/* Password */}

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
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    focusBorderColor="blue.700"
                    size="lg"
                    required
                  />
                </Box>

                {/* Login As */}

                <Box>
                  <Text
                    mb={2}
                    fontWeight="semibold"
                    color="gray.700"
                  >
                    Login As
                  </Text>

                  <Box
                    as="select"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    w="100%"
                    h="48px"
                    px={4}
                    borderRadius="md"
                    border="1px solid"
                    borderColor="gray.300"
                    bg="white"
                    required
                  >
                    <option value="tenant">Tenant</option>
                    <option value="landlord">Landlord</option>
                    <option value="auditor">Auditor</option>
                  </Box>
                </Box>

                
                {/* Login Button */}

                <Button
                  type="submit"
                  bg="blue.900"
                  colorPalette="white"
                  size="lg"
                  mt={2}
                  _hover={{
                    bg: "blue.800",
                  }}
                >
                  Login
                </Button>

                <Text
                  textAlign="center"
                  color="gray.600"
                  pt={2}
                >
                  Don't have an account?{" "}
                  <Link
                    as={RouterLink}
                    to="/signup"
                    color="blue.700"
                    fontWeight="bold"
                  >
                    Sign Up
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

export default Login;