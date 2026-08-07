
import { useState } from 'react'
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
} from '@chakra-ui/react'
import { Link as RouterLink, useNavigate } from 'react-router'
import toast, { Toaster } from 'react-hot-toast'

const Signup = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    accountType: 'tenant',
    first_name: '',
    last_name: '',
    nid: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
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

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    // Check NID length
    if (formData.nid.length !== 10) {
      toast.error('NID must be exactly 10 digits.')
      return
    }

    // API endpoints for each account type
    const apiEndpoints = {
      tenant: 'http://localhost:5001/api/tenants',
      landlord: 'http://localhost:5001/api/landlords',
      auditor: 'http://localhost:5001/api/auditors',
    }

    const endpoint = apiEndpoints[formData.accountType]

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          nid: formData.nid,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast.success('Account created successfully!')

        setTimeout(() => {
          navigate('/login')
        }, 1000)
      } else {
        toast.error(
          data.message || 'Unable to create account.'
        )
      }
    } catch (error) {
      console.error('Error during signup:', error)

      toast.error(
        error.message ||
          'An error occurred while signing up. Please try again.'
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
          maxW="600px"
          bg="white"
          p={8}
          borderRadius="lg"
          boxShadow="md"
        >
          <VStack spacing={6} align="stretch">
            <Heading textAlign="center">
              Create Your Account
            </Heading>

            <form onSubmit={handleSubmit}>
              <VStack spacing={5} align="stretch">

                {/* Account Type */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Account Type
                  </Text>

                  <Box
                    as="select"
                    name="accountType"
                    value={formData.accountType}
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

                {/* First Name & Last Name */}
                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  spacing={4}
                >
                  <Box>
                    <Text mb={2} fontWeight="medium">
                      First name
                    </Text>

                    <Input
                      type="text"
                      name="first_name"
                      placeholder="First name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      required
                    />
                  </Box>

                  <Box>
                    <Text mb={2} fontWeight="medium">
                      Last name
                    </Text>

                    <Input
                      type="text"
                      name="last_name"
                      placeholder="Last name"
                      value={formData.last_name}
                      onChange={handleInputChange}
                      required
                    />
                  </Box>
                </SimpleGrid>

                {/* NID */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    NID
                  </Text>

                  <Input
                    type="text"
                    name="nid"
                    placeholder="10-digit NID"
                    value={formData.nid}
                    onChange={handleInputChange}
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                  />
                </Box>

                {/* Phone Number */}
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Phone number
                  </Text>

                  <Input
                    type="tel"
                    name="phone"
                    placeholder="Phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </Box>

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

                {/* Password & Confirm Password */}
                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  spacing={4}
                >
                  <Box>
                    <Text mb={2} fontWeight="medium">
                      Password
                    </Text>

                    <Input
                      type="password"
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                    />
                  </Box>

                  <Box>
                    <Text mb={2} fontWeight="medium">
                      Confirm password
                    </Text>

                    <Input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                    />
                  </Box>
                </SimpleGrid>

                {/* Submit Button */}
                <Button
                  type="submit"
                  colorScheme="teal"
                  size="lg"
                  w="full"
                >
                  Create Account
                </Button>

                {/* Login Link */}
                <Text
                  textAlign="center"
                  fontSize="sm"
                  color="gray.600"
                >
                  Already have an account?{' '}

                  <Link
                    as={RouterLink}
                    to="/login"
                    color="teal.600"
                  >
                    Log in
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

export default Signup

