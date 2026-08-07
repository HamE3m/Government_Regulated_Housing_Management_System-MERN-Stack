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
import { Link as RouterLink } from 'react-router'
import {Toaster} from "react-hot-toast";

const Signup = () => {
  const [formData, setFormData] = useState({
    accountType: 'tenant',
    firstName: '',
    lastName: '',
    nid: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      const data = await response.json()
      if (data.success) {
        toast({ title: 'Account created successfully', status: 'success', duration: 3000 })
        navigate('/login')
      } else {
        toast({ title: 'Error', description: data.message, status: 'error', duration: 3000 })
      }
    } catch (error) {
      console.error('Error during signup:', error)
      toast({ title: 'Error', description: 'An error occurred while signing up. Please try again.', status: 'error', duration: 3000 })
    }
  }

  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bgGradient="linear(to-br, teal.50, blue.50)"
      px={4}
      py={8}
    >
      <Box
        as="form"
        onSubmit={handleSubmit}
        w="full"
        maxW="640px"
        bg="white"
        borderRadius="xl"
        boxShadow="xl"
        p={8}
      >
        <VStack spacing={5} align="stretch">
          <Heading size="lg" textAlign="center" color="teal.600">
            Create Your Account
          </Heading>

          <Box>
            <Text mb={2} fontWeight="medium">
              Account type
            </Text>
            <Box
              as="select"
              w="full"
              h="10"
              px={3}
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="md"
              value={formData.accountType}
              name="accountType"
              onChange={handleInputChange}
            >
              <option value="tenant">Tenant</option>
              <option value="landlord">Landlord</option>
              <option value="auditor">Auditor</option>
            </Box>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <Box>
              <Text mb={2} fontWeight="medium">
                First name
              </Text>
              <Input
                type="text"
                placeholder="First name"
                value={formData.firstName}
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
                placeholder="Last name"
                value={formData.lastName}
                onChange={handleInputChange}
                required
              />
            </Box>
          </SimpleGrid>

          <Box>
            <Text mb={2} fontWeight="medium">
              NID
            </Text>
            <Input
              type="text"
              placeholder="10-digit NID"
              value={formData.nid}
              onChange={handleInputChange}
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              required
            />
          </Box>
          <Box>
            <Text mb={2} fontWeight="medium">
              Phone number
            </Text>
            <Input
              type="tel"
              placeholder="Phone number"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              required
            />
          </Box>

          <Box>
            <Text mb={2} fontWeight="medium">
              Email
            </Text>
            <Input
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <Box>
              <Text mb={2} fontWeight="medium">
                Password
              </Text>
              <Input
                type="password"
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
                placeholder="Confirm your password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={handleInputChange}
                required
              />
            </Box>
          </SimpleGrid>

          <Button type="submit" colorScheme="teal" size="lg" w="full">
            Create Account
          </Button>

          <Text textAlign="center" fontSize="sm" color="gray.600">
            Already have an account?{' '}
            <Link as={RouterLink} to="/login" color="teal.600">
              Log in
            </Link>
          </Text>
        </VStack>
      </Box>
    </Flex>
  )
}

export default Signup