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

const Signup = () => {
  const [accountType, setAccountType] = useState('tenant')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [nid, setNid] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [buildingId, setBuildingId] = useState('')
  const [apartmentId, setApartmentId] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    console.log('Signup attempt:', {
      accountType,
      firstName,
      lastName,
      nid,
      phoneNumber,
      email,
      password,
      confirmPassword,
      buildingId: accountType === 'tenant' ? buildingId : undefined,
      apartmentId: accountType === 'tenant' ? apartmentId : undefined,
    })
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
              value={accountType}
              onChange={(event) => setAccountType(event.target.value)}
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
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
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
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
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
              value={nid}
              onChange={(event) => setNid(event.target.value.replace(/\D/g, '').slice(0, 10))}
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              required
            />
          </Box>

          {accountType === 'tenant' && (
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <Box>
                <Text mb={2} fontWeight="medium">
                  Building ID
                </Text>
                <Input
                  type="text"
                  placeholder="Building ObjectId"
                  value={buildingId}
                  onChange={(event) => setBuildingId(event.target.value)}
                  required
                />
              </Box>

              <Box>
                <Text mb={2} fontWeight="medium">
                  Apartment ID
                </Text>
                <Input
                  type="text"
                  placeholder="Apartment ObjectId"
                  value={apartmentId}
                  onChange={(event) => setApartmentId(event.target.value)}
                  required
                />
              </Box>
            </SimpleGrid>
          )}

          <Box>
            <Text mb={2} fontWeight="medium">
              Phone number
            </Text>
            <Input
              type="tel"
              placeholder="Phone number"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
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