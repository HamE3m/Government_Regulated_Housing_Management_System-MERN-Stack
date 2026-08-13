import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";

const LandlordDashboard = () => {
  const navigate = useNavigate();

  const [landlord, setLandlord] = useState(null);

  // Expense states
  const [expenses, setExpenses] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    reason: "",
    buildingId: "",
    date: "",
  });

  // Building states
  const [showBuildingForm, setShowBuildingForm] = useState(false);

  const [buildingForm, setBuildingForm] = useState({
    name: "",
    address: "",
    holdingNumber: "",
    total_apartments: "",
  });

  const [loading, setLoading] = useState(true);
// Announcement states
const [announcementForm, setAnnouncementForm] = useState({
  buildingId: "",
  announcement: "",
});

const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  // =========================================================
  // LOAD LANDLORD
  // =========================================================

  useEffect(() => {
    const loggedInLandlord = localStorage.getItem("landlord");

    if (!loggedInLandlord) {
      navigate("/login");
      return;
    }

    const landlordData = JSON.parse(loggedInLandlord);

    setLandlord(landlordData);

    fetchLandlordExpenses(landlordData._id);
  }, [navigate]);

  // =========================================================
  // GET EXPENSES + TOTAL
  // =========================================================

  const fetchLandlordExpenses = async (landlordId) => {
    try {
      const expensesResponse = await fetch(
        `http://localhost:5001/api/expenses/landlord/${landlordId}`
      );

      const expensesData = await expensesResponse.json();

      if (!expensesResponse.ok || !expensesData.success) {
        toast.error("Failed to load expenses.");
        return;
      }

      setExpenses(expensesData.expenses);

      const totalResponse = await fetch(
        `http://localhost:5001/api/expenses/landlord/${landlordId}/total`
      );

      const totalData = await totalResponse.json();

      if (!totalResponse.ok || !totalData.success) {
        toast.error("Failed to load expense total.");
        return;
      }

      setTotalExpense(totalData.total);
    } catch (error) {
      console.error(error);

      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // EXPENSE FORM INPUT
  // =========================================================

  const handleExpenseInputChange = (event) => {
    const { name, value } = event.target;

    setExpenseForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // =========================================================
  // ADD EXPENSE
  // =========================================================

  const handleAddExpense = async (event) => {
    event.preventDefault();

    if (
      !expenseForm.amount ||
      !expenseForm.reason ||
      !expenseForm.buildingId
    ) {
      toast.error(
        "Please enter amount, reason and select a building."
      );

      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/api/expenses",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            landlordId: landlord._id,
            buildingId: expenseForm.buildingId,
            amount: Number(expenseForm.amount),
            reason: expenseForm.reason,
            date: expenseForm.date || new Date(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message || "Failed to add expense."
        );

        return;
      }

      toast.success("Expense added successfully!");

      // Clear form
      setExpenseForm({
        amount: "",
        reason: "",
        buildingId: "",
        date: "",
      });

      // Hide form
      setShowExpenseForm(false);

      // Reload expenses
      await fetchLandlordExpenses(landlord._id);
    } catch (error) {
      console.error(error);

      toast.error("Unable to connect to the server.");
    }
  };

  // =========================================================
  // BUILDING FORM INPUT
  // =========================================================

  const handleBuildingInputChange = (event) => {
    const { name, value } = event.target;

    setBuildingForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // =========================================================
  // ADD BUILDING
  // =========================================================

  const handleAddBuilding = async (event) => {
    event.preventDefault();

    if (
      !buildingForm.name ||
      !buildingForm.address ||
      !buildingForm.holdingNumber ||
      !buildingForm.total_apartments
    ) {
      toast.error(
        "Please fill in all building information."
      );

      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/api/buildings",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            landlordId: landlord._id,
            name: buildingForm.name,
            address: buildingForm.address,
            holdingNumber: buildingForm.holdingNumber,
            total_apartments: Number(
              buildingForm.total_apartments
            ),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message || "Failed to create building."
        );

        return;
      }

      toast.success("Building added successfully!");

      // Clear form
      setBuildingForm({
        name: "",
        address: "",
        holdingNumber: "",
        total_apartments: "",
      });

      // Hide form
      setShowBuildingForm(false);

      // Add newly created building to landlord state
      const updatedLandlord = {
        ...landlord,

        buildings: [
          ...(landlord.buildings || []),
          data.building,
        ],
      };

      setLandlord(updatedLandlord);

      // Update localStorage
      localStorage.setItem(
        "landlord",
        JSON.stringify(updatedLandlord)
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };
// =========================================================
// CREATE ANNOUNCEMENT
// =========================================================

const handleCreateAnnouncement = async (event) => {
  event.preventDefault();

  if (
    !announcementForm.buildingId ||
    !announcementForm.announcement.trim()
  ) {
    toast.error("Please select a building and enter an announcement.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5001/api/landlords/announcement",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          landlordId: landlord._id,
          buildingId: announcementForm.buildingId,
          announcement: announcementForm.announcement,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      toast.error(
        data.message || "Failed to create announcement."
      );
      return;
    }

    toast.success("Announcement posted successfully!");

    // Update the announcement in the landlord state
    const updatedBuildings = landlord.buildings.map((building) =>
      building._id === announcementForm.buildingId
        ? {
            ...building,
            announcement: announcementForm.announcement,
          }
        : building
    );

    const updatedLandlord = {
      ...landlord,
      buildings: updatedBuildings,
    };

    setLandlord(updatedLandlord);

    // Update localStorage
    localStorage.setItem(
      "landlord",
      JSON.stringify(updatedLandlord)
    );

    // Clear form
    setAnnouncementForm({
      buildingId: "",
      announcement: "",
    });

    setShowAnnouncementForm(false);
  } catch (error) {
    console.error(error);
    toast.error("Unable to connect to the server.");
  }
};
// =========================================================
// DELETE ANNOUNCEMENT
// =========================================================

const handleDeleteAnnouncement = async (buildingId) => {
  try {
    const response = await fetch(
      "http://localhost:5001/api/landlords/announcement",
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          landlordId: landlord._id,
          buildingId: buildingId,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      toast.error(
        data.message || "Failed to delete announcement."
      );
      return;
    }

    toast.success("Announcement deleted successfully!");

    // Remove announcement from frontend state
    const updatedBuildings = landlord.buildings.map((building) =>
      building._id === buildingId
        ? {
            ...building,
            announcement: null,
          }
        : building
    );

    const updatedLandlord = {
      ...landlord,
      buildings: updatedBuildings,
    };

    setLandlord(updatedLandlord);

    // Update localStorage
    localStorage.setItem(
      "landlord",
      JSON.stringify(updatedLandlord)
    );
  } catch (error) {
    console.error(error);
    toast.error("Unable to connect to the server.");
  }
};
  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = () => {
    localStorage.removeItem("landlord");

    navigate("/login");
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (!landlord || loading) {
    return null;
  }

  // =========================================================
  // DASHBOARD UI
  // =========================================================

  return (
    <>
      <Toaster position="top-center" />

      <Box
        bg="gray.100"
        minH="100vh"
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <Flex
          bg="blue.900"
          color="white"
          justify="space-between"
          align="center"
          px={10}
          py={5}
          boxShadow="md"
        >
          <Heading size="lg">
            Landlord Dashboard
          </Heading>

          <Button
            colorPalette="red"
            onClick={logout}
          >
            Logout
          </Button>
        </Flex>

        <Box
          maxW="1300px"
          mx="auto"
          p={8}
        >
          {/* =====================================================
              WELCOME
          ====================================================== */}

          <Box mb={8}>
            <Heading
              size="lg"
              color="blue.900"
              mb={2}
            >
              Welcome, {landlord.first_name}!
            </Heading>

            <Text color="gray.600">
              Manage your properties and expenses from here.
            </Text>
          </Box>

          {/* =====================================================
              TOTAL EXPENSE
          ====================================================== */}

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="md"
            mb={8}
          >
            <Text
              color="gray.500"
              mb={2}
            >
              Lifetime Total Expenses
            </Text>

            <Heading
              color="green.600"
              size="2xl"
            >
              ৳{totalExpense.toLocaleString()}
            </Heading>
          </Box>

          {/* =====================================================
              LANDLORD INFORMATION
          ====================================================== */}

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="md"
            mb={8}
          >
            <Heading
              size="md"
              color="blue.900"
              mb={6}
            >
              Landlord Information
            </Heading>

            <Flex
              wrap="wrap"
              gap={10}
              justify="space-between"
            >
              <Box>
                <Text color="gray.500">
                  Name
                </Text>

                <Text
                  fontWeight="bold"
                  fontSize="lg"
                >
                  {landlord.first_name}{" "}
                  {landlord.last_name}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Email
                </Text>

                <Text>
                  {landlord.email}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">
                  Phone
                </Text>

                <Text>
                  {landlord.phone}
                </Text>
              </Box>
            </Flex>
          </Box>

          {/* =====================================================
              BUILDING SECTION
          ====================================================== */}

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="md"
            mb={8}
          >
            <Flex
            justify="space-between"
            align="center"
            mb={6}
          >
            <Heading
              size="md"
              color="blue.900"
            >
              My Buildings
            </Heading>

            <Flex gap={3}>
              <Button
                colorPalette="green"
                onClick={() =>
                  setShowAnnouncementForm(
                    !showAnnouncementForm
                  )
                }
              >
                {showAnnouncementForm
                  ? "Cancel"
                  : "Make Announcement"}
              </Button>

              <Button
                colorPalette="blue"
                onClick={() =>
                  setShowBuildingForm(
                    !showBuildingForm
                  )
                }
              >
                {showBuildingForm
                  ? "Cancel"
                  : "Add Building"}
              </Button>
            </Flex>
          </Flex>
            {/* =================================================
                ADD BUILDING FORM
            ================================================== */}

            {showBuildingForm && (
              <Box
                bg="gray.50"
                p={6}
                borderRadius="lg"
                mb={6}
                border="1px solid"
                borderColor="gray.200"
              >
                <Heading
                  size="sm"
                  color="blue.900"
                  mb={5}
                >
                  Add New Building
                </Heading>

                <form onSubmit={handleAddBuilding}>
                  <VStack
                    align="stretch"
                    gap={5}
                  >
                    {/* Building Name */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Building Name
                      </Text>

                      <Input
                        name="name"
                        placeholder="Enter building name"
                        value={buildingForm.name}
                        onChange={
                          handleBuildingInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    {/* Address */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Address
                      </Text>

                      <Input
                        name="address"
                        placeholder="Enter building address"
                        value={buildingForm.address}
                        onChange={
                          handleBuildingInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    {/* Holding Number */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Holding Number
                      </Text>

                      <Input
                        name="holdingNumber"
                        placeholder="Enter holding number"
                        value={
                          buildingForm.holdingNumber
                        }
                        onChange={
                          handleBuildingInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    {/* Total Apartments */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Total Apartments
                      </Text>

                      <Input
                        type="number"
                        name="total_apartments"
                        placeholder="Enter number of apartments"
                        value={
                          buildingForm.total_apartments
                        }
                        onChange={
                          handleBuildingInputChange
                        }
                        min="1"
                        bg="white"
                        required
                      />
                    </Box>

                    {/* Submit */}

                    <Button
                      type="submit"
                      colorPalette="green"
                    >
                      Save Building
                    </Button>
                  </VStack>
                </form>
              </Box>
            )}
            {/* =================================================
    ANNOUNCEMENT FORM
================================================== */}

{showAnnouncementForm && (
  <Box
    bg="gray.50"
    p={6}
    borderRadius="lg"
    mb={6}
    border="1px solid"
    borderColor="gray.200"
  >
    <Heading
      size="sm"
      color="blue.900"
      mb={5}
    >
      Make Building Announcement
    </Heading>

    <form onSubmit={handleCreateAnnouncement}>
      <VStack
        align="stretch"
        gap={5}
      >
        {/* Building */}

        <Box>
          <Text
            mb={2}
            fontWeight="semibold"
            color="gray.700"
          >
            Building
          </Text>

          <Box
            as="select"
            name="buildingId"
            value={announcementForm.buildingId}
            onChange={(event) =>
              setAnnouncementForm({
                ...announcementForm,
                buildingId: event.target.value,
              })
            }
            w="100%"
            h="40px"
            px={3}
            borderRadius="md"
            border="1px solid"
            borderColor="gray.300"
            bg="white"
            required
          >
            <option value="">
              Select a building
            </option>

            {landlord.buildings?.map((building) => (
              <option
                key={building._id}
                value={building._id}
              >
                {building.name}
              </option>
            ))}
          </Box>
        </Box>

        {/* Announcement */}

        <Box>
          <Text
            mb={2}
            fontWeight="semibold"
            color="gray.700"
          >
            Announcement
          </Text>

          <Textarea
            placeholder="Write an announcement for your tenants..."
            value={announcementForm.announcement}
            onChange={(event) =>
              setAnnouncementForm({
                ...announcementForm,
                announcement: event.target.value,
              })
            }
            bg="white"
            rows={5}
            required
          />
        </Box>

        <Button
          type="submit"
          colorPalette="green"
        >
          Post Announcement
        </Button>
      </VStack>
    </form>
  </Box>
)}

            {/* =================================================
                EXISTING BUILDINGS
            ================================================== */}

            {landlord.buildings &&
            landlord.buildings.length > 0 ? (
              <VStack
                align="stretch"
                gap={4}
              >
              {landlord.buildings.map((building) => (
              <Box
                key={building._id}
                p={5}
                border="1px solid"
                borderColor="gray.200"
                borderRadius="lg"
              >
                <Heading
                  size="sm"
                  mb={2}
                >
                  {building.name}
                </Heading>

                <Text color="gray.600">
                  Address: {building.address}
                </Text>

                <Text color="gray.600">
                  Holding Number: {building.holdingNumber}
                </Text>

                <Text color="gray.600">
                  Apartments: {building.total_apartments}
                </Text>

                {/* Announcement */}

                <Box
                  mt={5}
                  p={4}
                  bg="blue.50"
                  borderRadius="md"
                  border="1px solid"
                  borderColor="blue.100"
                >
                  <Text
                    fontWeight="bold"
                    color="blue.900"
                    mb={2}
                  >
                    Announcement
                  </Text>

                  {building.announcement ? (
                    <>
                      <Text color="gray.700" mb={3}>
                        {building.announcement}
                      </Text>

                      <Button
                        size="sm"
                        colorPalette="red"
                        onClick={() =>
                          handleDeleteAnnouncement(
                            building._id
                          )
                        }
                      >
                        Delete Announcement
                      </Button>
                    </>
                  ) : (
                    <Text color="gray.500">
                      No announcement for this building.
                    </Text>
                  )}
                </Box>
              </Box>
            ))}
              </VStack>
            ) : (
              <Text color="gray.500">
                You have no buildings yet.
              </Text>
            )}
          </Box>

          {/* =====================================================
              EXPENSE SECTION
          ====================================================== */}

          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="md"
            mb={8}
          >
            <Flex
              justify="space-between"
              align="center"
              mb={6}
            >
              <Heading
                size="md"
                color="blue.900"
              >
                Expense History
              </Heading>

              <Button
                colorPalette="blue"
                onClick={() =>
                  setShowExpenseForm(
                    !showExpenseForm
                  )
                }
              >
                {showExpenseForm
                  ? "Cancel"
                  : "Add Expense"}
              </Button>
            </Flex>

            {/* =================================================
                ADD EXPENSE FORM
            ================================================== */}

            {showExpenseForm && (
              <Box
                bg="gray.50"
                p={6}
                borderRadius="lg"
                mb={8}
                border="1px solid"
                borderColor="gray.200"
              >
                <Heading
                  size="sm"
                  color="blue.900"
                  mb={5}
                >
                  Add New Expense
                </Heading>

                <form onSubmit={handleAddExpense}>
                  <VStack
                    align="stretch"
                    gap={5}
                  >
                    {/* Building */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Building
                      </Text>

                      <Box
                        as="select"
                        name="buildingId"
                        value={
                          expenseForm.buildingId
                        }
                        onChange={
                          handleExpenseInputChange
                        }
                        w="100%"
                        h="40px"
                        px={3}
                        borderRadius="md"
                        border="1px solid"
                        borderColor="gray.300"
                        bg="white"
                        required
                      >
                        <option value="">
                          Select a building
                        </option>

                        {landlord.buildings?.map(
                          (building) => (
                            <option
                              key={building._id}
                              value={building._id}
                            >
                              {building.name}
                            </option>
                          )
                        )}
                      </Box>
                    </Box>

                    {/* Amount */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Amount (৳)
                      </Text>

                      <Input
                        type="number"
                        name="amount"
                        placeholder="Enter amount"
                        value={expenseForm.amount}
                        onChange={
                          handleExpenseInputChange
                        }
                        min="1"
                        required
                        bg="white"
                      />
                    </Box>

                    {/* Reason */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Reason
                      </Text>

                      <Textarea
                        name="reason"
                        placeholder="Why did you spend this money?"
                        value={expenseForm.reason}
                        onChange={
                          handleExpenseInputChange
                        }
                        required
                        bg="white"
                      />
                    </Box>

                    {/* Date */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                        color="gray.700"
                      >
                        Date
                      </Text>

                      <Input
                        type="date"
                        name="date"
                        value={expenseForm.date}
                        onChange={
                          handleExpenseInputChange
                        }
                        bg="white"
                      />
                    </Box>

                    {/* Save */}

                    <Button
                      type="submit"
                      colorPalette="green"
                    >
                      Save Expense
                    </Button>
                  </VStack>
                </form>
              </Box>
            )}

            {/* =================================================
                EXPENSE LIST
            ================================================== */}

            {expenses.length === 0 ? (
              <Text color="gray.500">
                No expenses recorded yet.
              </Text>
            ) : (
              <VStack
                align="stretch"
                gap={4}
              >
                {expenses.map((expense) => (
                  <Flex
                    key={expense._id}
                    justify="space-between"
                    align="center"
                    p={5}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                  >
                    <Box>
                      <Text fontWeight="bold">
                        {expense.reason}
                      </Text>

                      <Text
                        color="gray.500"
                        fontSize="sm"
                      >
                        {expense.building?.name ||
                          "No building specified"}
                      </Text>

                      <Text
                        color="gray.500"
                        fontSize="sm"
                      >
                        {expense.date
                          ? new Date(
                              expense.date
                            ).toLocaleDateString()
                          : "No date"}
                      </Text>
                    </Box>

                    <Text
                      fontWeight="bold"
                      color="green.600"
                      fontSize="lg"
                    >
                      ৳
                      {Number(
                        expense.amount
                      ).toLocaleString()}
                    </Text>
                  </Flex>
                ))}
              </VStack>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default LandlordDashboard;