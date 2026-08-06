import { useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Link,
  Input,
  Text,
  VStack,
} from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('tenant')

  const handleSubmit = (event) => {
    event.preventDefault()
    // Placeholder action until backend auth is connected.
    console.log('Login attempt:', { email, password, role })
  }

  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bgGradient="linear(to-br, teal.50, blue.50)"
      px={4}
    >
      <Box
        as="form"
        onSubmit={handleSubmit}
        w="full"
        maxW="420px"
        bg="white"
        borderRadius="xl"
        boxShadow="xl"
        p={8}
      >
        <VStack spacing={5} align="stretch">
          <Heading size="lg" textAlign="center" color="teal.600">
            Login To Your Account
          </Heading>

          <Box>
            <Text mb={2} fontWeight="medium">
              Email
            </Text>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Box>

          <Box>
            <Text mb={2} fontWeight="medium">
              Login as
            </Text>
            <Box
              as="select"
              w="full"
              h="10"
              px={3}
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="md"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="tenant">Tenant</option>
              <option value="landlord">Landlord</option>
              <option value="auditor">Auditor</option>
            </Box>
          </Box>

          <Box>
            <Text mb={2} fontWeight="medium">
              Password
            </Text>
            <Input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Box>

          <Button type="submit" colorScheme="teal" size="lg" w="full">
            Log In
          </Button>

          <Text textAlign="center" fontSize="sm" color="gray.600">
            Don&apos;t have an account?{' '}
            <Link as={RouterLink} to="/signup" color="teal.600">
              Sign up
            </Link>
          </Text>
        </VStack>
      </Box>
    </Flex>
  )
}

export default Login