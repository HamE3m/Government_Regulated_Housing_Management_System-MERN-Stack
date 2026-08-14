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

  // =========================================================
  // EXPENSE STATES
  // =========================================================

  const [expenses, setExpenses] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [showExpenseForm, setShowExpenseForm] =
    useState(false);

  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    reason: "",
    buildingId: "",
    date: "",
  });

  // =========================================================
  // BUILDING STATES
  // =========================================================

  const [showBuildingForm, setShowBuildingForm] =
    useState(false);

  const [buildingForm, setBuildingForm] = useState({
    name: "",
    address: "",
    holdingNumber: "",
    total_apartments: "",
  });

  const [loading, setLoading] = useState(true);

  // =========================================================
  // ANNOUNCEMENT STATES
  // =========================================================

  const [announcementForm, setAnnouncementForm] =
    useState({
      buildingId: "",
      announcement: "",
    });

  const [showAnnouncementForm, setShowAnnouncementForm] =
    useState(false);

  // =========================================================
  // APARTMENT STATES
  // =========================================================

  const [showApartmentForm, setShowApartmentForm] =
    useState(false);

  const [apartmentForm, setApartmentForm] = useState({
    buildingId: "",
    unit: "",
    floor: "",
    bedrooms: "",
    bathrooms: "",
    squareFeet: "",
    rent: "",
  });

  // =========================================================
  // TENANT STATES
  // =========================================================

  const [tenants, setTenants] = useState([]);
  const [apartments, setApartments] = useState([]);

  const [showTenantForm, setShowTenantForm] =
    useState(false);

  const [tenantForm, setTenantForm] = useState({
    buildingId: "",
    apartmentId: "",
    tenantId: "",
  });

  // =========================================================
  // LEGAL DOCUMENT STATES
  // =========================================================

  const [documents, setDocuments] = useState([]);

  const [showDocumentForm, setShowDocumentForm] =
    useState(false);

  const [documentForm, setDocumentForm] = useState({
    tenantId: "",
    documentName: "",
    file: null,
  });

  const [documentLoading, setDocumentLoading] =
    useState(false);

  // =========================================================
  // LOAD LANDLORD
  // =========================================================

  useEffect(() => {
    const loggedInLandlord =
      localStorage.getItem("landlord");

    if (!loggedInLandlord) {
      navigate("/login");
      return;
    }

    const landlordData =
      JSON.parse(loggedInLandlord);

    setLandlord(landlordData);

    fetchLandlordExpenses(
      landlordData._id
    );

    fetchDocuments(
      landlordData._id
    );
  }, [navigate]);

  // =========================================================
  // GET EXPENSES
  // =========================================================

  const fetchLandlordExpenses = async (
    landlordId
  ) => {
    try {
      const expensesResponse = await fetch(
        `http://localhost:5001/api/expenses/landlord/${landlordId}`
      );

      const expensesData =
        await expensesResponse.json();

      if (
        !expensesResponse.ok ||
        !expensesData.success
      ) {
        toast.error(
          "Failed to load expenses."
        );
        return;
      }

      setExpenses(
        expensesData.expenses
      );

      const totalResponse = await fetch(
        `http://localhost:5001/api/expenses/landlord/${landlordId}/total`
      );

      const totalData =
        await totalResponse.json();

      if (
        !totalResponse.ok ||
        !totalData.success
      ) {
        toast.error(
          "Failed to load expense total."
        );
        return;
      }

      setTotalExpense(
        totalData.total
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // EXPENSE FORM INPUT
  // =========================================================

  const handleExpenseInputChange = (
    event
  ) => {
    const { name, value } =
      event.target;

    setExpenseForm(
      (previousData) => ({
        ...previousData,
        [name]: value,
      })
    );
  };

  // =========================================================
  // ADD EXPENSE
  // =========================================================

  const handleAddExpense = async (
    event
  ) => {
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
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,

            buildingId:
              expenseForm.buildingId,

            amount: Number(
              expenseForm.amount
            ),

            reason:
              expenseForm.reason,

            date:
              expenseForm.date ||
              new Date(),
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to add expense."
        );

        return;
      }

      toast.success(
        "Expense added successfully!"
      );

      setExpenseForm({
        amount: "",
        reason: "",
        buildingId: "",
        date: "",
      });

      setShowExpenseForm(false);

      await fetchLandlordExpenses(
        landlord._id
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };

  // =========================================================
  // BUILDING FORM INPUT
  // =========================================================

  const handleBuildingInputChange = (
    event
  ) => {
    const { name, value } =
      event.target;

    setBuildingForm(
      (previousData) => ({
        ...previousData,
        [name]: value,
      })
    );
  };

  // =========================================================
  // ADD BUILDING
  // =========================================================

  const handleAddBuilding = async (
    event
  ) => {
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
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,

            name:
              buildingForm.name,

            address:
              buildingForm.address,

            holdingNumber:
              buildingForm.holdingNumber,

            total_apartments:
              Number(
                buildingForm.total_apartments
              ),
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to create building."
        );

        return;
      }

      toast.success(
        "Building added successfully!"
      );

      setBuildingForm({
        name: "",
        address: "",
        holdingNumber: "",
        total_apartments: "",
      });

      setShowBuildingForm(false);

      const updatedLandlord = {
        ...landlord,

        buildings: [
          ...(landlord.buildings ||
            []),

          data.building,
        ],
      };

      setLandlord(
        updatedLandlord
      );

      localStorage.setItem(
        "landlord",
        JSON.stringify(
          updatedLandlord
        )
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };

  // =========================================================
  // APARTMENT FORM INPUT
  // =========================================================

  const handleApartmentInputChange = (
    event
  ) => {
    const { name, value } =
      event.target;

    setApartmentForm(
      (previousData) => ({
        ...previousData,
        [name]: value,
      })
    );
  };

  // =========================================================
  // ADD APARTMENT
  // =========================================================

  const handleAddApartment = async (
    event
  ) => {
    event.preventDefault();

    if (
      !apartmentForm.buildingId ||
      !apartmentForm.unit ||
      !apartmentForm.floor ||
      !apartmentForm.bedrooms ||
      !apartmentForm.bathrooms ||
      !apartmentForm.squareFeet ||
      !apartmentForm.rent
    ) {
      toast.error(
        "Please fill in all apartment information."
      );

      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/api/apartments",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,

            building:
              apartmentForm.buildingId,

            unit:
              apartmentForm.unit,

            floor: Number(
              apartmentForm.floor
            ),

            bedrooms: Number(
              apartmentForm.bedrooms
            ),

            bathrooms: Number(
              apartmentForm.bathrooms
            ),

            squareFeet: Number(
              apartmentForm.squareFeet
            ),

            rent: Number(
              apartmentForm.rent
            ),
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to create apartment."
        );

        return;
      }

      toast.success(
        "Apartment added successfully!"
      );

      const selectedBuildingId =
        apartmentForm.buildingId;

      setApartmentForm({
        buildingId: "",
        unit: "",
        floor: "",
        bedrooms: "",
        bathrooms: "",
        squareFeet: "",
        rent: "",
      });

      setShowApartmentForm(false);

      if (
        tenantForm.buildingId ===
        selectedBuildingId
      ) {
        await fetchApartments(
          selectedBuildingId
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };

  // =========================================================
  // GET TENANTS
  // =========================================================

  const fetchTenants = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/tenants"
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to load tenants."
        );

        return;
      }

      setTenants(
        data.tenants
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load tenants."
      );
    }
  };

  // =========================================================
  // GET APARTMENTS
  // =========================================================

  const fetchApartments = async (
    buildingId
  ) => {
    if (!buildingId) {
      setApartments([]);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5001/api/apartments?buildingId=${buildingId}`
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to load apartments."
        );

        return;
      }

      setApartments(
        data.apartments
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load apartments."
      );
    }
  };

  // =========================================================
  // ADD TENANT
  // =========================================================

  const handleAddTenant = async (
    event
  ) => {
    event.preventDefault();

    if (
      !tenantForm.buildingId ||
      !tenantForm.apartmentId ||
      !tenantForm.tenantId
    ) {
      toast.error(
        "Please select a building, apartment and tenant."
      );

      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/api/apartments/add_tenant",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,

            apartmentId:
              tenantForm.apartmentId,

            tenantId:
              tenantForm.tenantId,
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to assign tenant."
        );

        return;
      }

      toast.success(
        "Tenant added successfully!"
      );

      setTenantForm({
        buildingId: "",
        apartmentId: "",
        tenantId: "",
      });

      setApartments([]);

      setShowTenantForm(false);

      await fetchTenants();
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };

  // =========================================================
  // ANNOUNCEMENT
  // =========================================================

  const handleCreateAnnouncement =
    async (event) => {
      event.preventDefault();

      if (
        !announcementForm.buildingId ||
        !announcementForm.announcement.trim()
      ) {
        toast.error(
          "Please select a building and enter an announcement."
        );

        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5001/api/landlords/announcement",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              landlordId:
                landlord._id,

              buildingId:
                announcementForm.buildingId,

              announcement:
                announcementForm.announcement,
            }),
          }
        );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          toast.error(
            data.message ||
              "Failed to create announcement."
          );

          return;
        }

        toast.success(
          "Announcement posted successfully!"
        );

        const updatedBuildings =
          landlord.buildings.map(
            (building) =>
              building._id ===
              announcementForm.buildingId
                ? {
                    ...building,
                    announcement:
                      announcementForm.announcement,
                  }
                : building
          );

        const updatedLandlord = {
          ...landlord,
          buildings:
            updatedBuildings,
        };

        setLandlord(
          updatedLandlord
        );

        localStorage.setItem(
          "landlord",
          JSON.stringify(
            updatedLandlord
          )
        );

        setAnnouncementForm({
          buildingId: "",
          announcement: "",
        });

        setShowAnnouncementForm(
          false
        );
      } catch (error) {
        console.error(error);

        toast.error(
          "Unable to connect to the server."
        );
      }
    };

  // =========================================================
  // DELETE ANNOUNCEMENT
  // =========================================================

  const handleDeleteAnnouncement =
    async (buildingId) => {
      try {
        const response = await fetch(
          "http://localhost:5001/api/landlords/announcement",
          {
            method: "DELETE",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              landlordId:
                landlord._id,

              buildingId:
                buildingId,
            }),
          }
        );

        const data =
          await response.json();

        if (
          !response.ok ||
          !data.success
        ) {
          toast.error(
            data.message ||
              "Failed to delete announcement."
          );

          return;
        }

        toast.success(
          "Announcement deleted successfully!"
        );

        const updatedBuildings =
          landlord.buildings.map(
            (building) =>
              building._id ===
              buildingId
                ? {
                    ...building,
                    announcement:
                      null,
                  }
                : building
          );

        const updatedLandlord = {
          ...landlord,
          buildings:
            updatedBuildings,
        };

        setLandlord(
          updatedLandlord
        );

        localStorage.setItem(
          "landlord",
          JSON.stringify(
            updatedLandlord
          )
        );
      } catch (error) {
        console.error(error);

        toast.error(
          "Unable to connect to the server."
        );
      }
    };

  // =========================================================
  // DOCUMENTS
  // =========================================================

  const fetchDocuments = async (
    landlordId
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5001/api/documents/landlord/${landlordId}`
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to load documents."
        );

        return;
      }

      setDocuments(
        data.documents
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load documents."
      );
    }
  };

  // =========================================================
  // DOCUMENT FORM INPUT
  // =========================================================

  const handleDocumentInputChange = (
    event
  ) => {
    const { name, value } =
      event.target;

    setDocumentForm(
      (previousData) => ({
        ...previousData,
        [name]: value,
      })
    );
  };

  // =========================================================
  // DOCUMENT FILE INPUT
  // =========================================================

  const handleDocumentFileChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      toast.error(
        "Only PDF, JPG and PNG files are allowed."
      );

      event.target.value = "";

      return;
    }

    if (
      file.size >
      10 * 1024 * 1024
    ) {
      toast.error(
        "File size must be 10 MB or less."
      );

      event.target.value = "";

      return;
    }

    setDocumentForm(
      (previousData) => ({
        ...previousData,
        file,
      })
    );
  };

  // =========================================================
  // UPLOAD DOCUMENT
  // =========================================================

  const handleUploadDocument = async (
    event
  ) => {
    event.preventDefault();

    if (
      !documentForm.tenantId
    ) {
      toast.error(
        "Please select a tenant."
      );

      return;
    }

    if (
      !documentForm.documentName.trim()
    ) {
      toast.error(
        "Please enter a document name."
      );

      return;
    }

    if (!documentForm.file) {
      toast.error(
        "Please select a document file."
      );

      return;
    }

    try {
      setDocumentLoading(true);

      const formData =
        new FormData();

      formData.append(
        "landlordId",
        landlord._id
      );

      formData.append(
        "tenantId",
        documentForm.tenantId
      );

      formData.append(
        "documentName",
        documentForm.documentName
      );

      formData.append(
        "document",
        documentForm.file
      );

      const response = await fetch(
        "http://localhost:5001/api/documents",
        {
          method: "POST",
          body: formData,
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to upload document."
        );

        return;
      }

      toast.success(
        "Document uploaded successfully!"
      );

      setDocumentForm({
        tenantId: "",
        documentName: "",
        file: null,
      });

      const fileInput =
        document.getElementById(
          "legal-document-file"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      setShowDocumentForm(false);

      await fetchDocuments(
        landlord._id
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to upload document."
      );
    } finally {
      setDocumentLoading(false);
    }
  };

  // =========================================================
  // VIEW DOCUMENT
  // =========================================================

  const handleViewDocument = (
    documentId
  ) => {
    window.open(
      `http://localhost:5001/api/documents/${documentId}/file`,
      "_blank"
    );
  };

  // =========================================================
  // DELETE DOCUMENT
  // =========================================================

  const handleDeleteDocument = async (
    documentId
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this document?"
      );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/api/documents",
        {
          method: "DELETE",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            documentId,
            landlordId:
              landlord._id,
          }),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        toast.error(
          data.message ||
            "Failed to delete document."
        );

        return;
      }

      toast.success(
        "Document deleted successfully!"
      );

      await fetchDocuments(
        landlord._id
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to delete document."
      );
    }
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = () => {
    localStorage.removeItem(
      "landlord"
    );

    navigate("/login");
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (!landlord || loading) {
    return null;
  }

  // =========================================================
  // DASHBOARD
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
              Welcome,{" "}
              {landlord.first_name}!
            </Heading>

            <Text color="gray.600">
              Manage your properties
              and expenses from here.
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
              ৳
              {Number(
                totalExpense
              ).toLocaleString()}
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
          BUILDINGS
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
              wrap="wrap"
              gap={3}
            >

              <Heading
                size="md"
                color="blue.900"
              >
                My Buildings
              </Heading>

              <Flex
                gap={3}
                wrap="wrap"
              >

                <Button
                  colorPalette="orange"
                  onClick={() =>
                    setShowApartmentForm(
                      !showApartmentForm
                    )
                  }
                >
                  {showApartmentForm
                    ? "Cancel"
                    : "Add Apartment"}
                </Button>

                <Button
                  colorPalette="purple"
                  onClick={() => {
                    const nextState =
                      !showTenantForm;

                    setShowTenantForm(
                      nextState
                    );

                    if (nextState) {
                      fetchTenants();
                    }
                  }}
                >
                  {showTenantForm
                    ? "Cancel"
                    : "Add Tenant"}
                </Button>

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
            ADD APARTMENT
            ================================================== */}

            {showApartmentForm && (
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
                  Add Apartment
                </Heading>

                <form
                  onSubmit={
                    handleAddApartment
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Building
                      </Text>

                      <Box
                        as="select"
                        name="buildingId"
                        value={
                          apartmentForm.buildingId
                        }
                        onChange={
                          handleApartmentInputChange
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
                              key={
                                building._id
                              }
                              value={
                                building._id
                              }
                            >
                              {building.name}
                            </option>
                          )
                        )}
                      </Box>
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Apartment Unit
                      </Text>

                      <Input
                        name="unit"
                        placeholder="Example: A-101"
                        value={
                          apartmentForm.unit
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Floor
                      </Text>

                      <Input
                        type="number"
                        name="floor"
                        placeholder="Example: 1"
                        value={
                          apartmentForm.floor
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        min="0"
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Bedrooms
                      </Text>

                      <Input
                        type="number"
                        name="bedrooms"
                        placeholder="Example: 3"
                        value={
                          apartmentForm.bedrooms
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        min="1"
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Bathrooms
                      </Text>

                      <Input
                        type="number"
                        name="bathrooms"
                        placeholder="Example: 2"
                        value={
                          apartmentForm.bathrooms
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        min="1"
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Area (square feet)
                      </Text>

                      <Input
                        type="number"
                        name="squareFeet"
                        placeholder="Example: 1200"
                        value={
                          apartmentForm.squareFeet
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        min="1"
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Monthly Rent (৳)
                      </Text>

                      <Input
                        type="number"
                        name="rent"
                        placeholder="Example: 25000"
                        value={
                          apartmentForm.rent
                        }
                        onChange={
                          handleApartmentInputChange
                        }
                        min="1"
                        bg="white"
                        required
                      />
                    </Box>

                    <Button
                      type="submit"
                      colorPalette="green"
                    >
                      Save Apartment
                    </Button>

                  </VStack>

                </form>
              </Box>
            )}

            {/* =================================================
            ADD TENANT
            ================================================== */}

            {showTenantForm && (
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
                  Add Tenant to Apartment
                </Heading>

                <form
                  onSubmit={
                    handleAddTenant
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Building
                      </Text>

                      <Box
                        as="select"
                        value={
                          tenantForm.buildingId
                        }
                        onChange={(
                          event
                        ) => {
                          const buildingId =
                            event.target.value;

                          setTenantForm({
                            buildingId,
                            apartmentId: "",
                            tenantId: "",
                          });

                          fetchApartments(
                            buildingId
                          );
                        }}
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
                              key={
                                building._id
                              }
                              value={
                                building._id
                              }
                            >
                              {building.name}
                            </option>
                          )
                        )}

                      </Box>
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Apartment
                      </Text>

                      <Box
                        as="select"
                        value={
                          tenantForm.apartmentId
                        }
                        onChange={(
                          event
                        ) =>
                          setTenantForm({
                            ...tenantForm,
                            apartmentId:
                              event.target.value,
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
                          Select an apartment
                        </option>

                        {apartments
                          .filter(
                            (apartment) =>
                              !apartment.isOccupied &&
                              !apartment.tenant
                          )
                          .map(
                            (apartment) => (
                              <option
                                key={
                                  apartment._id
                                }
                                value={
                                  apartment._id
                                }
                              >
                                {
                                  apartment.unit
                                }
                              </option>
                            )
                          )}

                      </Box>

                      {tenantForm.buildingId &&
                        apartments.filter(
                          (apartment) =>
                            !apartment.isOccupied &&
                            !apartment.tenant
                        ).length ===
                          0 && (
                          <Text
                            mt={2}
                            color="red.500"
                            fontSize="sm"
                          >
                            No empty apartments
                            are available in
                            this building.
                          </Text>
                        )}
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Tenant
                      </Text>

                      <Box
                        as="select"
                        value={
                          tenantForm.tenantId
                        }
                        onChange={(
                          event
                        ) =>
                          setTenantForm({
                            ...tenantForm,
                            tenantId:
                              event.target.value,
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
                          Select a tenant
                        </option>

                        {tenants
                          .filter(
                            (tenant) =>
                              !tenant.apartment
                          )
                          .map(
                            (tenant) => (
                              <option
                                key={
                                  tenant._id
                                }
                                value={
                                  tenant._id
                                }
                              >
                                {
                                  tenant.first_name
                                }{" "}
                                {
                                  tenant.last_name
                                }{" "}
                                -{" "}
                                {tenant.email}
                              </option>
                            )
                          )}

                      </Box>
                    </Box>

                    <Button
                      type="submit"
                      colorPalette="green"
                    >
                      Add Tenant
                    </Button>

                  </VStack>

                </form>
              </Box>
            )}

            {/* =================================================
            ADD BUILDING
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

                <form
                  onSubmit={
                    handleAddBuilding
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Building Name
                      </Text>

                      <Input
                        name="name"
                        placeholder="Enter building name"
                        value={
                          buildingForm.name
                        }
                        onChange={
                          handleBuildingInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Address
                      </Text>

                      <Input
                        name="address"
                        placeholder="Enter building address"
                        value={
                          buildingForm.address
                        }
                        onChange={
                          handleBuildingInputChange
                        }
                        bg="white"
                        required
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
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

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Total Apartments
                      </Text>

                      <Input
                        type="number"
                        name="total_apartments"
                        placeholder="Example: 10"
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

                <form
                  onSubmit={
                    handleCreateAnnouncement
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Building
                      </Text>

                      <Box
                        as="select"
                        name="buildingId"
                        value={
                          announcementForm.buildingId
                        }
                        onChange={(
                          event
                        ) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            buildingId:
                              event.target.value,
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

                        {landlord.buildings?.map(
                          (building) => (
                            <option
                              key={
                                building._id
                              }
                              value={
                                building._id
                              }
                            >
                              {building.name}
                            </option>
                          )
                        )}

                      </Box>
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Announcement
                      </Text>

                      <Textarea
                        placeholder="Write an announcement for your tenants..."
                        value={
                          announcementForm.announcement
                        }
                        onChange={(
                          event
                        ) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            announcement:
                              event.target.value,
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
            BUILDING LIST
            ================================================== */}

            {landlord.buildings &&
            landlord.buildings.length >
              0 ? (
              <VStack
                align="stretch"
                gap={4}
              >

                {landlord.buildings.map(
                  (building) => (
                    <Box
                      key={
                        building._id
                      }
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
                        Address:{" "}
                        {building.address}
                      </Text>

                      <Text color="gray.600">
                        Holding Number:{" "}
                        {
                          building.holdingNumber
                        }
                      </Text>

                      <Text color="gray.600">
                        Apartment Capacity:{" "}
                        {
                          building.total_apartments
                        }
                      </Text>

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
                            <Text
                              color="gray.700"
                              mb={3}
                            >
                              {
                                building.announcement
                              }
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
                            No announcement
                            for this building.
                          </Text>
                        )}

                      </Box>

                    </Box>
                  )
                )}

              </VStack>
            ) : (
              <Text color="gray.500">
                You have no buildings yet.
              </Text>
            )}

          </Box>

          {/* =====================================================
          LEGAL DOCUMENTS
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
              wrap="wrap"
              gap={3}
            >

              <Box>
                <Heading
                  size="md"
                  color="blue.900"
                >
                  Legal Documents
                </Heading>

                <Text
                  color="gray.500"
                  mt={1}
                >
                  Store tenant NIDs, rental
                  leases and other legal
                  documents.
                </Text>
              </Box>

              <Button
                colorPalette="blue"
                onClick={() => {
                const nextState = !showDocumentForm;

                 setShowDocumentForm(nextState);

                 if (nextState) {
                fetchTenants();
                 }
                }}
>
                {showDocumentForm
                 ? "Cancel"
                 : "Add Document"}
                </Button>

            </Flex>

            {/* =================================================
            UPLOAD DOCUMENT FORM
            ================================================== */}

            {showDocumentForm && (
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
                  Upload Legal Document
                </Heading>

                <form
                  onSubmit={
                    handleUploadDocument
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    {/* Tenant */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Tenant
                      </Text>

                      <Box
                        as="select"
                        name="tenantId"
                        value={
                          documentForm.tenantId
                        }
                        onChange={
                          handleDocumentInputChange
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
                          Select a tenant
                        </option>

                        {tenants.length ===
                          0 ? (
                          <option
                            value=""
                            disabled
                          >
                            No tenants found
                          </option>
                        ) : (
                          tenants.map(
                            (tenant) => (
                              <option
                                key={
                                  tenant._id
                                }
                                value={
                                  tenant._id
                                }
                              >
                                {
                                  tenant.first_name
                                }{" "}
                                {
                                  tenant.last_name
                                }{" "}
                                -{" "}
                                {
                                  tenant.email
                                }
                              </option>
                            )
                          )
                        )}

                      </Box>
                    </Box>

                    {/* Document Name */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Document Name
                      </Text>

                      <Input
                        name="documentName"
                        placeholder="Example: Tenant NID"
                        value={
                          documentForm.documentName
                        }
                        onChange={
                          handleDocumentInputChange
                        }
                        bg="white"
                        required
                      />

                      <Text
                        mt={2}
                        fontSize="sm"
                        color="gray.500"
                      >
                        Example: Tenant NID,
                        Rental Lease Agreement,
                        or Rent Agreement.
                      </Text>
                    </Box>

                    {/* File */}

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Document File
                      </Text>

                      <Input
                        id="legal-document-file"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={
                          handleDocumentFileChange
                        }
                        bg="white"
                        p={1}
                        required
                      />

                      <Text
                        mt={2}
                        fontSize="sm"
                        color="gray.500"
                      >
                        Allowed files: PDF,
                        JPG and PNG. Maximum
                        size: 10 MB.
                      </Text>
                    </Box>

                    <Button
                      type="submit"
                      colorPalette="green"
                      loading={
                        documentLoading
                      }
                    >
                      Upload Document
                    </Button>

                  </VStack>

                </form>

              </Box>
            )}

            {/* =================================================
            DOCUMENT LIST
            ================================================== */}

            {documents.length === 0 ? (
              <Box
                p={8}
                textAlign="center"
                border="1px dashed"
                borderColor="gray.300"
                borderRadius="lg"
              >
                <Text color="gray.500">
                  No legal documents have
                  been uploaded yet.
                </Text>
              </Box>
            ) : (
              <VStack
                align="stretch"
                gap={4}
              >

                {documents.map(
                  (document) => (
                    <Flex
                      key={
                        document._id
                      }
                      justify="space-between"
                      align="center"
                      gap={5}
                      p={5}
                      border="1px solid"
                      borderColor="gray.200"
                      borderRadius="lg"
                      wrap="wrap"
                    >

                      <Box flex="1">

                        <Text
                          fontWeight="bold"
                          fontSize="lg"
                        >
                          {document.documentName}
                        </Text>

                        <Text
                          color="blue.700"
                          fontWeight="semibold"
                          mt={1}
                        >
                          {document.tenant
                            ? `${document.tenant.first_name} ${document.tenant.last_name}`
                            : "Tenant unavailable"}
                        </Text>

                        <Text
                          color="gray.500"
                          fontSize="sm"
                          mt={1}
                        >
                          File:{" "}
                          {
                            document.originalFileName
                          }
                        </Text>

                        <Text
                          color="gray.500"
                          fontSize="sm"
                        >
                          Uploaded:{" "}
                          {document.uploadedAt
                            ? new Date(
                                document.uploadedAt
                              ).toLocaleDateString()
                            : "Unknown"}
                        </Text>

                      </Box>

                      <Flex
                        gap={3}
                        wrap="wrap"
                      >

                        <Button
                          colorPalette="blue"
                          onClick={() =>
                            handleViewDocument(
                              document._id
                            )
                          }
                        >
                          View
                        </Button>

                        <Button
                          colorPalette="red"
                          onClick={() =>
                            handleDeleteDocument(
                              document._id
                            )
                          }
                        >
                          Delete
                        </Button>

                      </Flex>

                    </Flex>
                  )
                )}

              </VStack>
            )}

          </Box>

          {/* =====================================================
          EXPENSES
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

            {/* ADD EXPENSE FORM */}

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

                <form
                  onSubmit={
                    handleAddExpense
                  }
                >

                  <VStack
                    align="stretch"
                    gap={5}
                  >

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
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
                              key={
                                building._id
                              }
                              value={
                                building._id
                              }
                            >
                              {building.name}
                            </option>
                          )
                        )}

                      </Box>
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Amount (৳)
                      </Text>

                      <Input
                        type="number"
                        name="amount"
                        placeholder="Enter amount"
                        value={
                          expenseForm.amount
                        }
                        onChange={
                          handleExpenseInputChange
                        }
                        min="1"
                        required
                        bg="white"
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Reason
                      </Text>

                      <Textarea
                        name="reason"
                        placeholder="Why did you spend this money?"
                        value={
                          expenseForm.reason
                        }
                        onChange={
                          handleExpenseInputChange
                        }
                        required
                        bg="white"
                      />
                    </Box>

                    <Box>
                      <Text
                        mb={2}
                        fontWeight="semibold"
                      >
                        Date
                      </Text>

                      <Input
                        type="date"
                        name="date"
                        value={
                          expenseForm.date
                        }
                        onChange={
                          handleExpenseInputChange
                        }
                        bg="white"
                      />
                    </Box>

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

            {/* EXPENSE LIST */}

            {expenses.length === 0 ? (
              <Text color="gray.500">
                No expenses recorded yet.
              </Text>
            ) : (
              <VStack
                align="stretch"
                gap={4}
              >

                {expenses.map(
                  (expense) => (
                    <Flex
                      key={
                        expense._id
                      }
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
                  )
                )}

              </VStack>
            )}

          </Box>

        </Box>
      </Box>
    </>
  );
};

export default LandlordDashboard;