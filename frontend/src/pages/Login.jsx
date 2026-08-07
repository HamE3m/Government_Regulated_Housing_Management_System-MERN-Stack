import { useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Link,
  Text,
  VStack,
} from '@chakra-ui/react'
import {
  Link as RouterLink,
  useNavigate,
} from 'react-router'
import toast, { Toaster } from 'react-hot-toast'

const Login = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'tenant',
  })

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const apiEndpoints = {
      tenant: 'http://localhost:5001/api/tenants/login',
      landlord: 'http://localhost:5001/api/landlords/login',
      auditor: 'http://localhost:5001/api/auditors/login',
    }

    const endpoint = apiEndpoints[formData.role]

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast.success('Login successful!')

        // Redirect based on account type
        setTimeout(() => {
          if (formData.role === 'tenant') {
            navigate('/TenantDashboard')
          } else if (formData.role === 'landlord') {
            navigate('/LandlordDashboard')
          } else if (formData.role === 'auditor') {
            navigate('/AuditorDashboard')
          }
        }, 500)
      } else {
        toast.error(
          data.message || 'Invalid email or password.'
        )
      }
    } catch (error) {
      console.error('Error during login:', error)

      toast.error(
        error.message ||
          'An error occurred while logging in. Please try again.'
      )
    }
  }

  return (
    <>
      <Toaster position="top-right" />

      <Flex
        minH="100vh"
        align="center"
        justify="center"
        bg="gray.50"
        p={4}
      >
        <Box
          w="full"
          maxW="450px"
          bg="white"
          p={8}
          borderRadius="lg"
          boxShadow="md"
        >
          <VStack spacing={6} align="stretch">
            <Heading textAlign="center">
              Login To Your Account
            </Heading>

            <form onSubmit={handleSubmit}>
              <VStack spacing={5} align="stretch">

                {/* Email */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Email
                  </Text>

                  <Input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </Box>

                {/* Login As */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Login as
                  </Text>

                  <Box
                    as="select"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    w="full"
                    h="40px"
                    px={3}
                    borderWidth="1px"
                    borderColor="gray.300"
                    borderRadius="md"
                    bg="white"
                    required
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

                {/* Password */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Password
                  </Text>

                  <Input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </Box>

                {/* Login Button */}
                <Button
                  type="submit"
                  colorScheme="teal"
                  size="lg"
                  w="full"
                >
                  Log In
                </Button>

                {/* Signup Link */}
                <Text
                  textAlign="center"
                  fontSize="sm"
                  color="gray.600"
                >
                  Don&apos;t have an account?{' '}

                  <Link
                    as={RouterLink}
                    to="/signup"
                    color="teal.600"
                  >
                    Sign up
                  </Link>
                </Text>

              </VStack>
            </form>
          </VStack>
        </Box>
      </Flex>
    </>
  )
}

export default Login
