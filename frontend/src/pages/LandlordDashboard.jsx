import {Box,Button,Flex,Heading,Input,Text,Textarea,VStack,HStack,Image} from "@chakra-ui/react";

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
    desco_account: "",
  });

  // =========================================================
  // APARTMENT LISTING STATES
  // =========================================================

  const [listings, setListings] = useState([]);
  const [landlordApartments, setLandlordApartments] =
    useState([]);
  const [showListingForm, setShowListingForm] =
    useState(false);

  const [editingListingId, setEditingListingId] =
    useState(null);

  const [listingForm, setListingForm] = useState({
    apartmentId: "",
    rent: "",
    availableFrom: "",
    listingDescription: "",
    images: "",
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

  useEffect(() => {
  if (landlord) {
    fetchListings();
  }
}, [landlord]);
  // =========================================================
  // GET LANDLORD APARTMENTS FOR LISTINGS
  // =========================================================

  const fetchLandlordApartments = async () => {
    try {
      if (!landlord?._id) {
        setLandlordApartments([]);
        return [];
      }

      const allApartments = [];

      for (const building of landlord.buildings || []) {
        const response = await fetch(
          `http://localhost:5001/api/apartments?buildingId=${building._id}`
        );

        const data = await response.json();

        if (response.ok && data.success) {
          allApartments.push(
            ...data.apartments.map((apartment) => ({
              ...apartment,
              buildingInfo: building,
            }))
          );
        }
      }
      setLandlordApartments(allApartments);
      return allApartments;

    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load apartments."
      );

      return [];
    }
  };

  // =========================================================
  // GET EXISTING RENTAL LISTINGS
  // =========================================================

  const fetchListings = async () => {
    try {
      const response = await fetch(
        "http://localhost:5001/api/apartments/rental-listings"
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message ||
          "Failed to load rental listings."
        );

        return;
      }

      // Only show listings belonging to this landlord
      const landlordListings =
        data.apartments.filter((apartment) => {
          const ownerId =
            apartment.owner?._id ||
            apartment.owner;

          return (
            ownerId &&
            String(ownerId) === String(landlord._id)
          );
        });

      setListings(landlordListings);

    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load rental listings."
      );
    }
  };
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
  // LISTING FORM INPUT
  // =========================================================

  const handleListingInputChange = (event) => {
    const {
      name,
      value
    } = event.target;

    setListingForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // =========================================================
  // CREATE / UPDATE RENTAL LISTING
  // =========================================================

  const handleCreateListing = async (event) => {
    event.preventDefault();

    if (!listingForm.apartmentId) {
      toast.error(
        "Please select an apartment."
      );
      return;
    }

    if (!listingForm.rent) {
      toast.error(
        "Please enter the rental price."
      );
      return;
    }

    if (Number(listingForm.rent) <= 0) {
      toast.error(
        "Rent must be greater than 0."
      );
      return;
    }

    if (!listingForm.availableFrom) {
      toast.error(
        "Please select the availability date."
      );
      return;
    }

    try {
      const images = listingForm.images
        .split(",")
        .map((image) => image.trim())
        .filter((image) => image !== "");

      const response = await fetch(
        "http://localhost:5001/api/apartments/create_listing",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            apartmentId:
              listingForm.apartmentId,

            landlordId:
              landlord._id,

            rent: Number(
              listingForm.rent
            ),

            availableFrom:
              listingForm.availableFrom,

            listingDescription:
              listingForm.listingDescription,

            images,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message ||
          "Failed to create listing."
        );

        return;
      }

      toast.success(
        "Apartment listed successfully!"
      );

      resetListingForm();

      await fetchListings();

    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to connect to the server."
      );
    }
  };

  // =========================================================
  // RESET LISTING FORM
  // =========================================================

  const resetListingForm = () => {
    setListingForm({
      apartmentId: "",
      rent: "",
      availableFrom: "",
      listingDescription: "",
      images: "",
    });

    setEditingListingId(null);
    setShowListingForm(false);
  };

  // =========================================================
  // UPDATE RENTAL LISTING
  // =========================================================

  const handleUpdateListing = async (event) => {
    event.preventDefault();

    if (!editingListingId) {
      return;
    }

    if (!listingForm.rent || Number(listingForm.rent) <= 0) {
      toast.error("Rent must be greater than 0.");
      return;
    }

    if (!listingForm.availableFrom) {
      toast.error("Please select the availability date.");
      return;
    }

    try {
      const images = listingForm.images
        .split(",")
        .map((image) => image.trim())
        .filter((image) => image !== "");

      const response = await fetch(
        `http://localhost:5001/api/apartments/update_listing/${editingListingId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,

            rent:
              Number(listingForm.rent),

            availableFrom:
              listingForm.availableFrom,

            listingDescription:
              listingForm.listingDescription,

            images,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message ||
          "Failed to update listing."
        );

        return;
      }

      toast.success(
        "Listing updated successfully!"
      );

      resetListingForm();

      await fetchListings();

    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to update listing."
      );
    }
  };

  // =========================================================
  // EDIT LISTING
  // =========================================================

  const startEditingListing = (apartment) => {
    setEditingListingId(
      apartment._id
    );

    setListingForm({
      apartmentId:
        apartment._id,

      rent:
        apartment.rent || "",

      availableFrom:
        apartment.availableFrom
          ? apartment.availableFrom
              .split("T")[0]
          : "",

      listingDescription:
        apartment.listingDescription ||
        "",

      images:
        apartment.images
          ? apartment.images.join(", ")
          : "",
    });

    setShowListingForm(true);
  };

  // =========================================================
  // REMOVE RENTAL LISTING
  // =========================================================

  const handleRemoveListing = async (
    apartmentId
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to remove this rental listing?"
      );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5001/api/apartments/remove_listing/${apartmentId}`,
        {
          method: "DELETE",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            landlordId:
              landlord._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(
          data.message ||
          "Failed to remove listing."
        );

        return;
      }

      toast.success(
        "Listing removed successfully!"
      );

      await fetchListings();

    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to remove listing."
      );
    }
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
            desco_account: apartmentForm.desco_account,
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
        desco_account: "",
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

    <Box bg="gray.100" minH="100vh">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <Flex
        bg="blue.900"
        color="white"
        justify="space-between"
        align="center"
        px={{ base: 5, md: 10 }}
        py={5}
        boxShadow="md"
      >
        <Heading size="lg">
          Landlord Dashboard
        </Heading>
        <HStack gap={3}>
          <Button
            colorPalette="blue"
            onClick={() => navigate("/")}
          >
            Homepage
          </Button>

          <Button
            colorPalette="red"
            onClick={logout}
          >
            Logout
          </Button>
        </HStack>
      </Flex>


      <Box
        maxW="1300px"
        mx="auto"
        p={{ base: 4, md: 8 }}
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
            Manage your buildings, apartments, tenants,
            rental listings, documents and expenses.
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
            {Number(totalExpense).toLocaleString()}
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

              <Text fontSize="lg">
                {landlord.email}
              </Text>
            </Box>

            <Box>
              <Text color="gray.500">
                Phone
              </Text>

              <Text fontSize="lg">
                {landlord.phone}
              </Text>
            </Box>

          </Flex>
        </Box>


        {/* =====================================================
            MY BUILDINGS
        ====================================================== */}

        <Box
          bg="white"
          p={{ base: 5, md: 8 }}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >

          {/* BUILDING HEADER */}

          <Flex
            justify="space-between"
            align="center"
            mb={6}
            wrap="wrap"
            gap={4}
          >

            <Box>
              <Heading
                size="md"
                color="blue.900"
              >
                My Buildings
              </Heading>

              <Text
                color="gray.500"
                mt={1}
              >
                Manage your buildings and their apartments.
              </Text>
            </Box>

            <Flex
              gap={3}
              wrap="wrap"
            >

              <Button
                colorPalette="orange"
                onClick={() =>
                  setShowApartmentForm(!showApartmentForm)
                }
              >
                {showApartmentForm
                  ? "Cancel"
                  : "Add Apartment"}
              </Button>

              <Button
                colorPalette="purple"
                onClick={() => {
                  const nextState = !showTenantForm;

                  setShowTenantForm(nextState);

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
              ADD APARTMENT FORM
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

              <form onSubmit={handleAddApartment}>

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
                      value={apartmentForm.buildingId}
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
                            key={building._id}
                            value={building._id}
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
                      value={apartmentForm.unit}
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
                      value={apartmentForm.floor}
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
                      value={apartmentForm.bedrooms}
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
                      value={apartmentForm.bathrooms}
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
                      value={apartmentForm.squareFeet}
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
                      value={apartmentForm.rent}
                      onChange={
                        handleApartmentInputChange
                      }
                      min="1"
                      bg="white"
                      required
                    />
                    <Text
                      mb={2}
                      fontWeight="semibold"
                    >
                      DESCO Account
                    </Text>
                    
                    <Input
                      name="desco_account"
                      value={apartmentForm.desco_account}
                      onChange={(event) =>
                          setApartmentForm((previousData) => ({
                              ...previousData,
                              desco_account: event.target.value,
                          }))
                      }
                      placeholder="Enter DESCO account number"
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
                      value={buildingForm.name}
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
                      value={buildingForm.address}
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
                      value={buildingForm.holdingNumber}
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
              TENANT FORM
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

              <form onSubmit={handleAddTenant}>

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
                      value={tenantForm.buildingId}
                      onChange={(event) => {

                        const buildingId =
                          event.target.value;

                        setTenantForm({
                          buildingId,
                          apartmentId: "",
                          tenantId: "",
                        });

                        fetchApartments(buildingId);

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
                            key={building._id}
                            value={building._id}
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
                      value={tenantForm.apartmentId}
                      onChange={(event) =>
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
                              key={apartment._id}
                              value={apartment._id}
                            >
                              {apartment.unit}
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
                      Tenant
                    </Text>

                    <Box
                      as="select"
                      value={tenantForm.tenantId}
                      onChange={(event) =>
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
                              key={tenant._id}
                              value={tenant._id}
                            >
                              {tenant.first_name}{" "}
                              {tenant.last_name} -{" "}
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
                onSubmit={handleCreateAnnouncement}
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
                        announcementForm.buildingId
                      }
                      onChange={(event) =>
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
                            key={building._id}
                            value={building._id}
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
                      onChange={(event) =>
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
          landlord.buildings.length > 0 ? (

            <VStack
              align="stretch"
              gap={5}
            >

              {landlord.buildings.map(
                (building) => (

                  <Box
                    key={building._id}
                    p={6}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                    bg="gray.50"
                  >

                    <Flex
                      justify="space-between"
                      align="start"
                      wrap="wrap"
                      gap={4}
                    >

                      <Box>

                        <Heading
                          size="sm"
                          color="blue.900"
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
                          {building.holdingNumber}
                        </Text>

                        <Text color="gray.600">
                          Apartment Capacity:{" "}
                          {building.total_apartments}
                        </Text>

                      </Box>

                      <Box
                        bg={
                          building.verificationStatus === "verified"
                            ? "green.100"
                            : building.verificationStatus === "rejected"
                            ? "red.100"
                            : "orange.100"
                        }
                        color={
                          building.verificationStatus === "verified"
                            ? "green.700"
                            : building.verificationStatus === "rejected"
                            ? "red.700"
                            : "orange.700"
                        }
                        px={4}
                        py={1}
                        borderRadius="full"
                        fontSize="sm"
                        fontWeight="bold"
                      >
                        {building.verificationStatus ||
                          "Pending"}
                      </Box>

                    </Flex>


                    {/* ANNOUNCEMENT */}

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
                          No announcement for this
                          building.
                        </Text>

                      )}

                    </Box>

                  </Box>

                )
              )}

            </VStack>

          ) : (

            <Box
              p={8}
              textAlign="center"
              border="1px dashed"
              borderColor="gray.300"
              borderRadius="lg"
            >
              <Text color="gray.500">
                You have no buildings yet.
              </Text>
            </Box>

          )}

        </Box>


        {/* =====================================================
            RENTAL LISTINGS
        ====================================================== */}

        <Box
          bg="white"
          p={{ base: 5, md: 8 }}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >

          {/* =================================================
              LISTING HEADER
          ================================================== */}

          <Flex
            justify="space-between"
            align="center"
            mb={6}
            wrap="wrap"
            gap={4}
          >

            <Box>

              <Heading
                size="md"
                color="blue.900"
              >
                My Rental Listings
              </Heading>

              <Text
                color="gray.500"
                mt={1}
              >
                Manage apartments that you have listed
                for rent.
              </Text>

            </Box>


            <Button
              colorPalette="teal"
              onClick={() => {

                setEditingListingId(null);

                setListingForm({
                  apartmentId: "",
                  rent: "",
                  availableFrom: "",
                  listingDescription: "",
                  images: "",
                });

                setShowListingForm(
                  !showListingForm
                );

                fetchLandlordApartments();
                setLandlordApartments(allApartments);

              }}
            >
              {showListingForm
                ? "Cancel"
                : "Create Listing"}
            </Button>

          </Flex>


          {/* =================================================
              CREATE / EDIT LISTING FORM
          ================================================== */}

          {showListingForm && (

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
                {editingListingId
                  ? "Update Rental Listing"
                  : "Create Rental Listing"}
              </Heading>


              <form
                onSubmit={
                  editingListingId
                    ? handleUpdateListing
                    : handleCreateListing
                }
              >

                <VStack
                  align="stretch"
                  gap={5}
                >

                  {/* APARTMENT */}

                  <Box>

                    <Text
                      mb={2}
                      fontWeight="semibold"
                    >
                      Apartment
                    </Text>

                    <Box
                      as="select"
                      name="apartmentId"
                      value={listingForm.apartmentId}
                      onChange={handleListingInputChange}
                      w="100%"
                      h="40px"
                      px={3}
                      borderRadius="md"
                      border="1px solid"
                      borderColor="gray.300"
                      bg="white"
                      required
                      disabled={!!editingListingId}
                    >
                      <option value="">
                        Select an apartment
                      </option>

                      {landlordApartments
                        ?.filter(
                          (apartment) =>
                            !listings.some(
                              (listing) =>
                                String(listing._id) ===
                                String(apartment._id)
                            )
                        )
                        .map((apartment) => (
                        <option
                          key={apartment._id}
                          value={apartment._id}
                        >
                          {apartment.building?.name || "Building"} - Unit{" "}
                          {apartment.unit}
                        </option>
                      ))}
                    </Box>

                    <Text
                      mt={2}
                      fontSize="sm"
                      color="gray.500"
                    >
                      You can list an apartment even
                      if it is currently occupied.
                    </Text>

                  </Box>


                  {/* RENT */}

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
                      placeholder="Example: 30000"
                      value={listingForm.rent}
                      onChange={
                        handleListingInputChange
                      }
                      min="1"
                      bg="white"
                      required
                    />

                    <Text
                      mt={2}
                      fontSize="sm"
                      color="gray.500"
                    >
                      You can set a different rental
                      price for this listing.
                    </Text>

                  </Box>


                  {/* AVAILABLE FROM */}

                  <Box>

                    <Text
                      mb={2}
                      fontWeight="semibold"
                    >
                      Available From
                    </Text>

                    <Input
                      type="date"
                      name="availableFrom"
                      value={
                        listingForm.availableFrom
                      }
                      onChange={
                        handleListingInputChange
                      }
                      bg="white"
                      required
                    />

                    <Text
                      mt={2}
                      fontSize="sm"
                      color="gray.500"
                    >
                      Select the date when the apartment will be available for rent.
                    </Text>

                  </Box>


                  {/* DESCRIPTION */}

                  <Box>

                    <Text
                      mb={2}
                      fontWeight="semibold"
                    >
                      Listing Description
                    </Text>

                    <Textarea
                      name="listingDescription"
                      placeholder="Describe the apartment, facilities, location, etc."
                      value={
                        listingForm.listingDescription
                      }
                      onChange={
                        handleListingInputChange
                      }
                      bg="white"
                      rows={5}
                    />

                  </Box>


                  {/* IMAGES */}

                  <Box>

                    <Text
                      mb={2}
                      fontWeight="semibold"
                    >
                      Apartment Images
                    </Text>

                    <Input
                      name="images"
                      placeholder="Paste image URLs separated by commas"
                      value={
                        listingForm.images
                      }
                      onChange={
                        handleListingInputChange
                      }
                      bg="white"
                    />

                    <Text
                      mt={2}
                      fontSize="sm"
                      color="gray.500"
                    >
                      Example: image1.jpg, image2.jpg
                    </Text>

                  </Box>


                  {/* FORM BUTTONS */}

                  <HStack
                    gap={3}
                    flexWrap="wrap"
                  >

                    <Button
                      type="submit"
                      colorPalette="green"
                    >
                      {editingListingId
                        ? "Update Listing"
                        : "Post Listing"}
                    </Button>

                    <Button
                      type="button"
                      colorPalette="gray"
                      onClick={
                        resetListingForm
                      }
                    >
                      Cancel
                    </Button>

                  </HStack>

                </VStack>

              </form>

            </Box>

          )}


          {/* =================================================
              LISTING COUNT
          ================================================== */}

          <Flex
            justify="space-between"
            align="center"
            mb={5}
          >

            <Text
              fontWeight="semibold"
              color="gray.700"
            >
              Current Listings
            </Text>

            <Box
              bg="teal.100"
              color="teal.700"
              px={3}
              py={1}
              borderRadius="full"
              fontSize="sm"
              fontWeight="bold"
            >
              {listings.length}{" "}
              {listings.length === 1
                ? "Listing"
                : "Listings"}
            </Box>

          </Flex>


          {/* =================================================
              LISTING CARDS
          ================================================== */}

          {listings.length === 0 ? (

            <Box
              p={10}
              textAlign="center"
              border="1px dashed"
              borderColor="gray.300"
              borderRadius="lg"
            >

              <Heading
                size="sm"
                color="gray.600"
                mb={2}
              >
                No Rental Listings
              </Heading>

              <Text
                color="gray.500"
                mb={5}
              >
                You have not listed any apartments
                for rent yet.
              </Text>

              <Button
                colorPalette="teal"
                onClick={() => {

                  setEditingListingId(null);

                  setListingForm({
                    apartmentId: "",
                    rent: "",
                    availableFrom: "",
                    listingDescription: "",
                    images: "",
                  });

                  setShowListingForm(true);

                  fetchLandlordApartments();
                  setLandlordApartments(allApartments);

                }}
              >
                Create Your First Listing
              </Button>

            </Box>

          ) : (

            <VStack
              align="stretch"
              gap={5}
            >

              {listings.map(
                (apartment) => (

                  <Box
                    key={apartment._id}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="lg"
                    overflow="hidden"
                    bg="white"
                  >

                    <Flex
                      gap={6}
                      p={5}
                      wrap="wrap"
                    >

                      {/* IMAGE */}

                      {apartment.images &&
                      apartment.images.length > 0 ? (

                        <Image
                          src={
                            apartment.images[0]
                          }
                          alt={`Apartment ${apartment.unit}`}
                          width="240px"
                          height="170px"
                          objectFit="cover"
                          borderRadius="md"
                        />

                      ) : (

                        <Flex
                          width="240px"
                          height="170px"
                          bg="gray.100"
                          borderRadius="md"
                          align="center"
                          justify="center"
                        >

                          <Text color="gray.500">
                            No Image
                          </Text>

                        </Flex>

                      )}


                      {/* INFORMATION */}

                      <Box
                        flex="1"
                        minW="280px"
                      >

                        <Flex
                          justify="space-between"
                          align="center"
                          mb={3}
                          gap={3}
                          wrap="wrap"
                        >

                          <Heading
                            size="md"
                            color="blue.900"
                          >
                            Apartment{" "}
                            {apartment.unit}
                          </Heading>

                          <Box
                            bg="green.100"
                            color="green.700"
                            px={3}
                            py={1}
                            borderRadius="full"
                            fontSize="sm"
                            fontWeight="bold"
                          >
                            Listed
                          </Box>

                        </Flex>


                        <Text
                          color="gray.600"
                          mb={1}
                        >
                          Building:{" "}
                          {apartment.building?.name ||
                            apartment.buildingInfo?.name ||
                            "Unknown"}
                        </Text>


                        <Text
                          fontSize="xl"
                          fontWeight="bold"
                          color="blue.700"
                          mb={2}
                        >
                          ৳
                          {Number(
                            apartment.rent
                          ).toLocaleString()}
                          {" / month"}
                        </Text>


                        <Text
                          color="gray.600"
                          mb={1}
                        >
                          Available From:{" "}
                          {apartment.availableFrom
                            ? new Date(
                                apartment.availableFrom
                              ).toLocaleDateString()
                            : "Not specified"}
                        </Text>


                        <Text
                          color="gray.600"
                          mb={3}
                        >
                          {apartment.bedrooms} bedrooms
                          {" • "}
                          {apartment.bathrooms} bathrooms
                          {" • "}
                          {apartment.squareFeet} sq ft
                        </Text>


                        {apartment.listingDescription && (

                          <Text
                            color="gray.600"
                            fontSize="sm"
                            mb={4}
                          >
                            {apartment.listingDescription}
                          </Text>

                        )}


                        {/* ACTIONS */}

                        <HStack
                          gap={3}
                          flexWrap="wrap"
                        >

                          <Button
                            colorPalette="blue"
                            size="sm"
                            onClick={() =>
                              startEditingListing(
                                apartment
                              )
                            }
                          >
                            Edit Listing
                          </Button>

                          <Button
                            colorPalette="red"
                            size="sm"
                            onClick={() =>
                              handleRemoveListing(
                                apartment._id
                              )
                            }
                          >
                            Remove Listing
                          </Button>

                        </HStack>

                      </Box>

                    </Flex>

                  </Box>

                )
              )}

            </VStack>

          )}

        </Box>


        {/* =====================================================
            LEGAL DOCUMENTS
        ====================================================== */}

        <Box
          bg="white"
          p={{ base: 5, md: 8 }}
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
                Store tenant NIDs, rental leases
                and other legal documents.
              </Text>

            </Box>


            <Button
              colorPalette="blue"
              onClick={() => {

                const nextState =
                  !showDocumentForm;

                setShowDocumentForm(
                  nextState
                );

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


          {/* DOCUMENT FORM */}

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

                      {tenants.map(
                        (tenant) => (
                          <option
                            key={tenant._id}
                            value={tenant._id}
                          >
                            {tenant.first_name}{" "}
                            {tenant.last_name} -{" "}
                            {tenant.email}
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

                  </Box>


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


          {/* DOCUMENT LIST */}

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
                    key={document._id}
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
                        {document.originalFileName}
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
          p={{ base: 5, md: 8 }}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >

          <Flex
            justify="space-between"
            align="center"
            mb={6}
          >

            <Box>

              <Heading
                size="md"
                color="blue.900"
              >
                Expense History
              </Heading>

              <Text
                color="gray.500"
                mt={1}
              >
                Track your property-related expenses.
              </Text>

            </Box>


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


          {/* EXPENSE FORM */}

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
                            key={building._id}
                            value={building._id}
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

            <Box
              p={8}
              textAlign="center"
              border="1px dashed"
              borderColor="gray.300"
              borderRadius="lg"
            >

              <Text color="gray.500">
                No expenses recorded yet.
              </Text>

            </Box>

          ) : (

            <VStack
              align="stretch"
              gap={4}
            >

              {expenses.map(
                (expense) => (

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