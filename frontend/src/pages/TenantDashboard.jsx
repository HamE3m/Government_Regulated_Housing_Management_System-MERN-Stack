import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Input,
  Text,
  Textarea,
  VStack,
  Table,
  Spinner,
  Badge,
  SimpleGrid,
  IconButton,
  Portal,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";


const TenantDashboard = () => {
  const navigate = useNavigate();

  const [tenant, setTenant] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);

  // DESCO States
  const [descoInfo, setDescoInfo] = useState(null);
  const [rechargeHistory, setRechargeHistory] = useState([]);
  const [usageHistory, setUsageHistory] = useState([]);

  const [descoLoading, setDescoLoading] = useState(false);
  const [descoError, setDescoError] = useState("");

  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [complaintForm, setComplaintForm] = useState({
    title: "",
    description: "",
  });
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [payments, setPayments] = useState([]);
const [paymentLoading, setPaymentLoading] = useState(true);

// Notification States
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [notificationOpen, setNotificationOpen] = useState(false);
const [notificationLoading, setNotificationLoading] = useState(false);

  // =========================================================
// MAINTENANCE REQUEST
// =========================================================

const [maintenanceForm, setMaintenanceForm] = useState({
  issue: "",
  description: "",
});

const [submittingMaintenance, setSubmittingMaintenance] = useState(false);

  // =========================================================
  // REVIEWS
  // =========================================================

  const [myReview, setMyReview] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    review: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReview, setEditingReview] = useState(false);

  const [buildingReviews, setBuildingReviews] = useState([]);
  const [buildingRating, setBuildingRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  

  // =========================================================
  // LOAD TENANT DATA
  // =========================================================

  useEffect(() => {
    const loggedInTenant = localStorage.getItem("tenant");

    if (!loggedInTenant) {
      navigate("/login");
      return;
    }

    const tenantData = JSON.parse(loggedInTenant);
    setTenant(tenantData);


  // Fetch Desco Data
  const fetchDescoData = async () => {
      if (!tenantData?.apartment?._id) {
          return;
      }

      if (!tenantData?.apartment?.desco_account) {
          return;
      }

      setDescoLoading(true);
      setDescoError("");

      try {
          const apartmentId = tenantData.apartment._id;

          const [
              balanceResponse,
              rechargeResponse,
              usageResponse
          ] = await Promise.all([
              fetch(
                  `http://localhost:5001/api/desco/apartment/${apartmentId}`
              ),
              fetch(
                  `http://localhost:5001/api/desco/apartment/${apartmentId}/recharge-history`
              ),
              fetch(
                  `http://localhost:5001/api/desco/apartment/${apartmentId}/usage-history`
              )
          ]);

          const balanceResult = await balanceResponse.json();
          const rechargeResult = await rechargeResponse.json();
          const usageResult = await usageResponse.json();
          console.log("Recharge API response:", rechargeResult);
          console.log("Usage API response:", usageResult);



          // Balance + customer information
          if (!balanceResponse.ok || !balanceResult.success) {
              throw new Error(
                  balanceResult.message ||
                  "Failed to fetch DESCO information"
              );
          }

          setDescoInfo(balanceResult.data);

          if (rechargeResult.success) {
              console.log("Recharge history:", rechargeResult.history);
              setRechargeHistory(rechargeResult.history || []);
          }

          if (usageResult.success) {
              console.log("Usage history:", usageResult.usage);
              setUsageHistory(usageResult.usage || []);
          }

      } catch (error) {
          console.error("DESCO error:", error);
          setDescoError(error.message);
      } finally {
          setDescoLoading(false);
      }
  };

  fetchDescoData();   


    const fetchDocuments = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/documents/tenant/${tenantData._id}`
        );
        const data = await response.json();

        if (data.success) {
          setDocuments(data.documents);
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setDocumentsLoading(false);
      }
    };

    const fetchComplaints = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/complaints/tenant/${tenantData._id}`
        );
        const data = await response.json();

        if (data.success) {
          setComplaints(data.complaints);
        }
      } catch (error) {
        console.error("Error fetching complaints:", error);
      } finally {
        setComplaintsLoading(false);
      }
    };

    const fetchPayments = async () => {

    try {

        const tenantId = tenantData._id;


        if (!tenantId) {
            console.error("Tenant ID missing");
            return;
        }


        const { data } = await axios.get(
            `http://localhost:5001/api/payment/history/${tenantId}`
        );


        if (data.success) {

            setPayments(
                data.payments || []
            );

        }


    } catch(error) {

        console.error(
            "Payment history error:",
            error.response?.data || error.message
        );


    } finally {

        setPaymentLoading(false);

    }

};

const fetchNotifications = async () => {
    try {
        setNotificationLoading(true);

        const response = await fetch(
            `http://localhost:5001/api/notifications/${tenantData._id}`
        );

        const data = await response.json();

        if (data.success) {
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        }
    } catch (error) {
        console.error("Notification fetch error:", error);
    } finally {
        setNotificationLoading(false);
    }
};

    fetchDocuments();
    fetchComplaints();
    fetchPayments();
    fetchNotifications();
  }, [navigate]);

  // =========================================================
  // LOAD REVIEW DATA AFTER TENANT IS AVAILABLE
  // =========================================================

  useEffect(() => {
    if (!tenant || !tenant.building?._id) {
      setReviewLoading(false);
      setReviewsLoading(false);
      return;
    }

    const buildingId = tenant.building._id;

    const fetchMyReview = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/reviews/tenant/${tenant._id}/building/${buildingId}`
        );
        const data = await response.json();

        if (data.success && data.hasReview) {
          setMyReview(data.review);
          setReviewForm({
            rating: data.review.rating,
            review: data.review.review,
          });
        } else {
          setMyReview(null);
          setReviewForm({
            rating: 0,
            review: "",
          });
        }
      } catch (error) {
        console.error("Error fetching my review:", error);
      } finally {
        setReviewLoading(false);
      }
    };

    const fetchBuildingReviews = async () => {
      try {
        const response = await fetch(
          `http://localhost:5001/api/reviews/building/${buildingId}`
        );
        const data = await response.json();

        if (data.success) {
          setBuildingReviews(data.reviews || []);
          setBuildingRating(data.rating || 0);
          setTotalReviews(data.totalReviews || 0);
        }
      } catch (error) {
        console.error("Error fetching building reviews:", error);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchMyReview();
    fetchBuildingReviews();
  }, [tenant]);

  // =========================================================
  // Payment
  // =========================================================
    const pay = async () => {
        try {
            const { data } = await axios.post('http://localhost:5001/api/payment', { amount: tenant.apartment.rent , tenantId: tenant._id });
            window.location.href = data.bkash_URL
        } catch (error) {
            console.error("Payment error:", error);
            console.log("Server response:", error.response?.data);
        }
    }

    const markNotificationAsRead = async (notificationId) => {
        try {
            const response = await fetch(
                `http://localhost:5001/api/notifications/${notificationId}/read`,
                {
                    method: "PUT",
                }
            );

            const data = await response.json();

            if (data.success) {
                setNotifications((previous) =>
                    previous.map((notification) =>
                        notification._id === notificationId
                            ? { ...notification, isRead: true }
                            : notification
                    )
                );

                setUnreadCount((previous) =>
                    Math.max(previous - 1, 0)
                );
            }
        } catch (error) {
            console.error(
                "Mark notification as read error:",
                error
            );
        }
    }; 
    const markAllNotificationsAsRead = async () => {
        try {
            const response = await fetch(
                `http://localhost:5001/api/notifications/${tenant._id}/read-all`,
                {
                    method: "PUT",
                }
            );

            const data = await response.json();

            if (data.success) {
                setNotifications((previous) =>
                    previous.map((notification) => ({
                        ...notification,
                        isRead: true,
                    }))
                );

                setUnreadCount(0);
            }
        } catch (error) {
            console.error(
                "Mark all notifications error:",
                error
            );
        }
    };

    const handleNotificationClick = async (notification) => {
      if (!notification.isRead) {
          await markNotificationAsRead(notification._id);
      }

      setNotificationOpen(false);

      if (!notification.relatedId) {
          return;
      }

      switch (notification.type) {
          case "complaint":
              navigate(
                  `/complaints/${notification.relatedId}`
              );
              break;

          case "maintenance":
              navigate(
                  `/maintenance/${notification.relatedId}`
              );
              break;

          case "announcement":
              // We don't have an announcement details route yet.
              break;

          case "rent_due":
              // We can connect this to payment later.
              break;

          case "rent_paid":
              // Mainly relevant to landlord.
              break;

          default:
              break;
      }
  };
  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = () => {
    localStorage.removeItem("tenant");
    navigate("/login");
  };

  // Last 10 days of electricity cost
  const dailyUsageHistory = [...usageHistory]
    .map((item) => ({
      ...item,
      parsedDate: new Date(item.date),
      consumedTaka: Number(item.consumedTaka || 0),
    }))
    .filter((item) => !isNaN(item.parsedDate.getTime()))
    .sort((a, b) => a.parsedDate - b.parsedDate)
    .slice(-10);

  
  const handleMaintenanceInputChange = (e) => {
  const { name, value } = e.target;

  setMaintenanceForm((previous) => ({
    ...previous,
    [name]: value,
  }));
};


  const handleSubmitMaintenance = async (e) => {
  e.preventDefault();

  if (!tenant?._id) {
    alert("Tenant information missing");
    return;
  }

  try {
    setSubmittingMaintenance(true);

    const response = await fetch(
      "http://localhost:5001/api/maintenance/create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          tenantId: tenant._id,
          issue: maintenanceForm.issue,
          description: maintenanceForm.description,
        }),
      }
    );


    const data = await response.json();


    if (data.success) {

      alert("Maintenance request submitted successfully.");

      setMaintenanceForm({
        issue: "",
        description: "",
      });

    } else {

      alert(data.message || "Failed to submit request.");

    }


  } catch(error){

    console.error(error);
    alert("Something went wrong.");

  } finally {

    setSubmittingMaintenance(false);

  }

};


  // =========================================================
  // COMPLAINT
  // =========================================================

  const handleComplaintInputChange = (e) => {
    const { name, value } = e.target;

    setComplaintForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();

    if (!tenant?.building?._id || !tenant?.apartment?._id) {
      alert("You must be assigned to a building and apartment first.");
      return;
    }

    try {
      setSubmittingComplaint(true);

      const response = await fetch(
        "http://localhost:5001/api/complaints",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tenantId: tenant._id,
            buildingId: tenant.building._id,
            apartmentId: tenant.apartment._id,
            title: complaintForm.title,
            description: complaintForm.description,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Complaint submitted successfully.");

        setComplaintForm({
          title: "",
          description: "",
        });

        if (data.complaint) {
          setComplaints((previous) => [
            data.complaint,
            ...previous,
          ]);
        }
      } else {
        alert(data.message || "Failed to submit complaint.");
      }
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Something went wrong while submitting the complaint.");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  // =========================================================
  // REVIEW
  // =========================================================

  const handleRatingClick = (rating) => {
    setReviewForm((previous) => ({
      ...previous,
      rating,
    }));
  };

  const handleReviewTextChange = (e) => {
    setReviewForm((previous) => ({
      ...previous,
      review: e.target.value,
    }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!tenant?.building?._id) {
      alert("You are not assigned to a building.");
      return;
    }

    if (!reviewForm.rating) {
      alert("Please select a rating from 1 to 5.");
      return;
    }

    if (!reviewForm.review.trim()) {
      alert("Please write a review.");
      return;
    }

    try {
      setSubmittingReview(true);

      const isEditing = Boolean(myReview);

      const url = isEditing
        ? `http://localhost:5001/api/reviews/${myReview._id}`
        : "http://localhost:5001/api/reviews";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isEditing
            ? {
                tenantId: tenant._id,
                rating: reviewForm.rating,
                review: reviewForm.review,
              }
            : {
                tenantId: tenant._id,
                buildingId: tenant.building._id,
                rating: reviewForm.rating,
                review: reviewForm.review,
              }
        ),
      });

      const data = await response.json();

      if (!data.success) {
        alert(data.message || "Failed to save review.");
        return;
      }

      alert(
        isEditing
          ? "Review updated successfully."
          : "Review submitted successfully."
      );

      setMyReview(data.review);
      setEditingReview(false);

      // Refresh public building reviews and rating.
      const reviewsResponse = await fetch(
        `http://localhost:5001/api/reviews/building/${tenant.building._id}`
      );
      const reviewsData = await reviewsResponse.json();

      if (reviewsData.success) {
        setBuildingReviews(reviewsData.reviews || []);
        setBuildingRating(reviewsData.rating || 0);
        setTotalReviews(reviewsData.totalReviews || 0);
      }
    } catch (error) {
      console.error("Error saving review:", error);
      alert("Something went wrong while saving the review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const cancelReviewEdit = () => {
    if (myReview) {
      setReviewForm({
        rating: myReview.rating,
        review: myReview.review,
      });
    } else {
      setReviewForm({
        rating: 0,
        review: "",
      });
    }

    setEditingReview(false);
  };

  // =========================================================
  // STATUS HELPERS
  // =========================================================

  const getStatusText = (status) => {
    if (status === "pending") return "Pending";
    if (status === "in_progress") return "In Progress";
    if (status === "resolved") return "Resolved";
    return status;
  };

  const getStatusColor = (status) => {
    if (status === "pending") return "orange.500";
    if (status === "in_progress") return "blue.500";
    if (status === "resolved") return "green.500";
    return "gray.500";
  };

  const renderStars = (rating, clickable = false) => {
    return (
      <HStack gap={1}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Button
            key={star}
            type="button"
            variant="ghost"
            size="sm"
            minW="28px"
            h="32px"
            p={0}
            color={star <= rating ? "yellow.400" : "gray.300"}
            fontSize="24px"
            cursor={clickable ? "pointer" : "default"}
            onClick={
              clickable
                ? () => handleRatingClick(star)
                : undefined
            }
            _hover={
              clickable
                ? { color: "yellow.400" }
                : {}
            }
          >
            ★
          </Button>
        ))}
      </HStack>
    );
  };


const formatNotificationDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

  if (!tenant) {
    return null;
  }

  return (
    <Box bg="gray.100" minH="100vh">

      {/* HEADER */}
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
            Tenant Dashboard
        </Heading>

        <HStack gap={3} position="relative">

            {/* NOTIFICATION AREA */}
            <Box position="relative">

                <IconButton
                    aria-label="Notifications"
                    variant="ghost"
                    color="white"
                    size="lg"
                    onClick={() =>
                        setNotificationOpen(
                            (previous) => !previous
                        )
                    }
                    _hover={{
                        bg: "blue.800",
                    }}
                >
                    🔔

                    {unreadCount > 0 && (
                        <Badge
                            position="absolute"
                            top="-1"
                            right="-1"
                            bg="red.500"
                            color="white"
                            borderRadius="full"
                            fontSize="10px"
                            minW="18px"
                            h="18px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            px={1}
                        >
                            {unreadCount > 99
                                ? "99+"
                                : unreadCount}
                        </Badge>
                    )}
                </IconButton>

                {/* NOTIFICATION DROPDOWN */}
                {notificationOpen && (
                    <Box
                        position="absolute"
                        top="calc(100% + 10px)"
                        right="0"
                        width="380px"
                        maxH="500px"
                        bg="white"
                        color="gray.800"
                        borderRadius="xl"
                        boxShadow="xl"
                        border="1px solid"
                        borderColor="gray.200"
                        zIndex={1000}
                        overflow="hidden"
                    >

                        {/* DROPDOWN HEADER */}
                        <Flex
                            justify="space-between"
                            align="center"
                            p={4}
                            borderBottom="1px solid"
                            borderColor="gray.200"
                        >
                            <Box>
                                <Text
                                    fontWeight="bold"
                                    fontSize="lg"
                                >
                                    Notifications
                                </Text>

                                {unreadCount > 0 && (
                                    <Text
                                        fontSize="sm"
                                        color="gray.500"
                                    >
                                        {unreadCount} unread
                                    </Text>
                                )}
                            </Box>

                            {unreadCount > 0 && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    colorPalette="blue"
                                    onClick={
                                        markAllNotificationsAsRead
                                    }
                                >
                                    Mark all as read
                                </Button>
                            )}
                        </Flex>

                        {/* NOTIFICATION LIST */}
                        <Box
                            maxH="420px"
                            overflowY="auto"
                        >

                            {notificationLoading ? (
                                <Flex
                                    justify="center"
                                    p={8}
                                >
                                    <Spinner
                                        size="md"
                                        color="blue.500"
                                    />
                                </Flex>

                            ) : notifications.length === 0 ? (

                                <Box
                                    p={8}
                                    textAlign="center"
                                >
                                    <Text
                                        fontSize="2xl"
                                        mb={2}
                                    >
                                        🔔
                                    </Text>

                                    <Text
                                        fontWeight="semibold"
                                        color="gray.600"
                                    >
                                        No notifications
                                    </Text>

                                    <Text
                                        fontSize="sm"
                                        color="gray.400"
                                        mt={1}
                                    >
                                        You're all caught up.
                                    </Text>
                                </Box>

                            ) : (

                                notifications.map(
                                    (notification) => (
                                        <Box
                                            key={
                                                notification._id
                                            }
                                            p={4}
                                            borderBottom="1px solid"
                                            borderColor="gray.100"
                                            bg={
                                                notification.isRead
                                                    ? "white"
                                                    : "blue.50"
                                            }
                                            cursor={
                                                notification.relatedId
                                                    ? "pointer"
                                                    : "default"
                                            }
                                            _hover={{
                                                bg: "gray.50",
                                            }}
                                            onClick={() =>
                                                handleNotificationClick(
                                                    notification
                                                )
                                            }
                                        >

                                            <Flex
                                                justify="space-between"
                                                gap={3}
                                            >

                                                <Box flex="1">

                                                    <Flex
                                                        align="center"
                                                        gap={2}
                                                        mb={1}
                                                    >
                                                        <Text
                                                            fontWeight="bold"
                                                            fontSize="sm"
                                                        >
                                                            {
                                                                notification.title
                                                            }
                                                        </Text>

                                                        {!notification.isRead && (
                                                            <Box
                                                                w="7px"
                                                                h="7px"
                                                                bg="blue.500"
                                                                borderRadius="full"
                                                            />
                                                        )}
                                                    </Flex>

                                                    <Text
                                                        fontSize="sm"
                                                        color="gray.600"
                                                        lineHeight="1.4"
                                                    >
                                                        {
                                                            notification.message
                                                        }
                                                    </Text>

                                                    <Text
                                                        fontSize="xs"
                                                        color="gray.400"
                                                        mt={2}
                                                    >
                                                        {formatNotificationDate(
                                                            notification.createdAt
                                                        )}
                                                    </Text>

                                                </Box>

                                            </Flex>

                                        </Box>
                                    )
                                )
                            )}

                        </Box>

                    </Box>
                )}

            </Box>

            {/* HOMEPAGE */}
            <Button
                colorPalette="blue"
                onClick={() => navigate("/")}
            >
                Homepage
            </Button>

            {/* LOGOUT */}
            <Button
                colorPalette="red"
                onClick={logout}
            >
                Logout
            </Button>

        </HStack>
    </Flex>

      <Box maxW="1300px" mx="auto" p={8}>

        {/* TENANT INFORMATION */}
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Tenant Information
          </Heading>

          <Flex wrap="wrap" gap={10} justify="space-between">
            <Box>
              <Text color="gray.500">Name</Text>
              <Text fontWeight="bold" fontSize="lg">
                {tenant.first_name} {tenant.last_name}
              </Text>
            </Box>

            <Box>
              <Text color="gray.500">Email</Text>
              <Text>{tenant.email}</Text>
            </Box>

            <Box>
              <Text color="gray.500">Phone</Text>
              <Text>{tenant.phone}</Text>
            </Box>

            <Box>
              <Text color="gray.500">NID</Text>
              <Text>{tenant.nid}</Text>
            </Box>
          </Flex>
        </Box>

        {/* BUILDING INFORMATION */}
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Building Information
          </Heading>

          {tenant.building ? (
            <>
              <Flex wrap="wrap" gap={10}>
                <Box>
                  <Text color="gray.500">Building Name</Text>
                  <Text fontWeight="bold">
                    {tenant.building.name}
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">Address</Text>
                  <Text>{tenant.building.address}</Text>
                </Box>

                <Box>
                  <Text color="gray.500">Holding Number</Text>
                  <Text>{tenant.building.holdingNumber}</Text>
                </Box>

                <Box>
                  <Text color="gray.500">Apartments</Text>
                  <Text>{tenant.building.total_apartments}</Text>
                </Box>

                <Box>
                  <Text color="gray.500">Rating</Text>
                  <Text fontWeight="bold">
                    ⭐ {buildingRating || tenant.building.rating || 0}/5
                  </Text>
                </Box>

                <Box>
                  <Text color="gray.500">Status</Text>
                  <Text>{tenant.building.verificationStatus}</Text>
                </Box>
              </Flex>

              <Box
                mt={8}
                p={6}
                bg="blue.50"
                borderRadius="lg"
                border="1px solid"
                borderColor="blue.200"
              >
                <Heading size="sm" color="blue.900" mb={4}>
                  Building Announcement
                </Heading>

                {tenant.building.announcement ? (
                  <Text color="gray.700">
                    {tenant.building.announcement}
                  </Text>
                ) : (
                  <Text color="gray.500">
                    There are no announcements from your building.
                  </Text>
                )}
              </Box>
            </>
          ) : (
            <Text color="gray.500">
              No building assigned.
            </Text>
          )}
        </Box>

        {/* APARTMENT INFORMATION */}
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Apartment Information
          </Heading>

          {tenant.apartment ? (
            <Flex wrap="wrap" gap={10}>
              <Box>
                <Text color="gray.500">Unit</Text>
                <Text fontWeight="bold">
                  {tenant.apartment.unit}
                </Text>
              </Box>

              <Box>
                <Text color="gray.500">Floor</Text>
                <Text>{tenant.apartment.floor}</Text>
              </Box>

              <Box>
                <Text color="gray.500">Bedrooms</Text>
                <Text>{tenant.apartment.bedrooms}</Text>
              </Box>

              <Box>
                <Text color="gray.500">Bathrooms</Text>
                <Text>{tenant.apartment.bathrooms}</Text>
              </Box>

              <Box>
                <Text color="gray.500">Area</Text>
                <Text>{tenant.apartment.squareFeet} sq.ft.</Text>
              </Box>

              <Box>
                <Text color="gray.500">Monthly Rent</Text>
                <Text color="green.600" fontWeight="bold">
                  ৳{tenant.apartment.rent}
                </Text>
              </Box>
            </Flex>
          ) : (
            <Text color="gray.500">
              No apartment assigned.
            </Text>
          )}
        </Box>

{/* =====================================================
    PAYMENT TRANSACTION HISTORY
===================================================== */}

<Box
  bg="white"
  p={6}
  borderRadius="2xl"
  boxShadow="sm"
  border="1px solid"
  borderColor="gray.200"
  mb={8}
>

<Flex
  justify="space-between"
  align="center"
  mb={5}
>

<Heading
  size="md"
  color="blue.900"
>
  Payment History
</Heading>


<Badge
  colorPalette="green"
  variant="subtle"
  px={3}
  py={1}
  borderRadius="full"
>
  {payments.length} Transactions
</Badge>


</Flex>


{
paymentLoading ? (

<Flex
  justify="center"
  py={10}
>

<Spinner
  size="lg"
  color="blue.500"
/>

</Flex>


) : payments.length === 0 ? (

<Flex
  justify="center"
  py={10}
>

<Text color="gray.500">
No payment records available.
</Text>

</Flex>


) : (

<Box
overflowX="auto"
>


<Table.Root
size="sm"
variant="outline"
rounded="lg"
overflow="hidden"
>


<Table.Header>

<Table.Row
bg="blue.50"
>

<Table.ColumnHeader>
SL
</Table.ColumnHeader>


<Table.ColumnHeader>
Transaction ID
</Table.ColumnHeader>


<Table.ColumnHeader>
Payment ID
</Table.ColumnHeader>


<Table.ColumnHeader>
Amount
</Table.ColumnHeader>


<Table.ColumnHeader>
Date
</Table.ColumnHeader>


<Table.ColumnHeader>
Status
</Table.ColumnHeader>


</Table.Row>

</Table.Header>



<Table.Body>


{
payments.map((payment,index)=>(

<Table.Row
key={payment._id}
_hover={{
bg:"gray.50"
}}
>


<Table.Cell>

{index + 1}

</Table.Cell>



<Table.Cell>

<Text
fontWeight="medium"
fontSize="sm"
>

{payment.trxID || "N/A"}

</Text>

</Table.Cell>



<Table.Cell>

<Text
fontSize="sm"
>

{payment.paymentID || "N/A"}

</Text>

</Table.Cell>



<Table.Cell>

<Text
fontWeight="bold"
color="green.600"
>

৳ {payment.amount}

</Text>

</Table.Cell>



<Table.Cell>

<Text
fontSize="sm"
color="gray.600"
>

{
payment.date
?
new Date(payment.date)
.toLocaleDateString()
:
new Date(payment.createdAt)
.toLocaleDateString()
}

</Text>

</Table.Cell>



<Table.Cell>


<Badge
colorPalette="green"
variant="subtle"
borderRadius="full"
>

SUCCESS

</Badge>


</Table.Cell>


</Table.Row>


))

}


</Table.Body>


</Table.Root>

<Button
  colorPalette="green"
  onClick={pay}
>
  Pay with bKash
</Button>

</Box>

)

}


</Box>


        {/* DESCO data */}
        <Box>

            {/* ACCOUNT INFORMATION */}
            <Box
                p={5}
                bg="gray.50"
                borderRadius="lg"
                border="1px solid"
                borderColor="gray.200"
            >
                <Flex
                    justify="space-between"
                    align="center"
                    mb={4}
                >
                    <Heading
                        size="sm"
                        color="blue.900"
                    >
                        DESCO Account Information
                    </Heading>
                </Flex>

                <SimpleGrid
                    columns={{
                        base: 1,
                        sm: 2,
                        lg: 4
                    }}
                    gap={4}
                >

                    {/* Account Number */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Account Number
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                            color="blue.900"
                        >
                            {tenant.apartment.desco_account}
                        </Text>
                    </Box>

                    {/* Current Balance */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Current Balance
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="lg"
                            color="green.600"
                        >
                            ৳{descoInfo?.balance?.balance ?? "N/A"}
                        </Text>
                    </Box>

                    {/* Customer Name */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Customer
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                        >
                            {descoInfo?.customer?.customerName || "N/A"}
                        </Text>
                    </Box>

                    {/* Meter Number */}
                    <Box>
                        <Text
                            color="gray.500"
                            fontSize="xs"
                            mb={1}
                        >
                            Meter Number
                        </Text>

                        <Text
                            fontWeight="bold"
                            fontSize="sm"
                        >
                            {descoInfo?.customer?.meterNo || "N/A"}
                        </Text>
                    </Box>

                </SimpleGrid>

                {/* Address */}
                <Box mt={4}>
                    <Text
                        color="gray.500"
                        fontSize="xs"
                        mb={1}
                    >
                        Address
                    </Text>

                    <Text
                        fontWeight="bold"
                        fontSize="sm"
                    >
                        {descoInfo?.customer?.installationAddress || "N/A"}
                    </Text>
                </Box>
            </Box>


            {/*  USAGE + RECHARGE HISTORY */}
            <SimpleGrid
                columns={{
                    base: 1,
                    lg: 2
                }}
                gap={5}
                mt={5}
            >

                {/* 10 DAY ELECTRICITY USAGE */}

                <Box
                    p={5}
                    bg="white"
                    borderRadius="lg"
                    border="1px solid"
                    borderColor="gray.200"
                >

                    <Heading
                        size="sm"
                        color="blue.900"
                        mb={1}
                    >
                        Last 10 Day Electricity Usage
                    </Heading>

                    <Text
                        color="gray.500"
                        fontSize="xs"
                        mb={5}
                    >
                        in BDT
                    </Text>

                    {dailyUsageHistory.length === 0 ? (

                        <Text
                            color="gray.500"
                            fontSize="sm"
                        >
                            No usage data available.
                        </Text>

                    ) : (

                        <Box
                            width="100%"
                            height="280px"
                        >

                            <Flex
                                align="flex-end"
                                justify="space-between"
                                width="100%"
                                height="240px"
                                px={1}
                                gap={2}
                            >

                                {dailyUsageHistory.map((item, index) => {

                                    const value =
                                        Number(item.consumedTaka || 0);

                                    const maxValue = Math.max(
                                        ...dailyUsageHistory.map(
                                            usage =>
                                                Number(
                                                    usage.consumedTaka || 0
                                                )
                                        ),
                                        1
                                    );

                                    const barHeight =
                                        (value / maxValue) * 180;

                                    return (
                                        <Flex
                                            key={index}
                                            direction="column"
                                            align="center"
                                            justify="flex-end"
                                            height="240px"
                                            flex="1"
                                            minW="0"
                                        >

                                            {/* Amount */}
                                            <Text
                                                fontSize="9px"
                                                color="gray.600"
                                                mb={1}
                                                whiteSpace="nowrap"
                                            >
                                                ৳{value.toFixed(2)}
                                            </Text>

                                            {/* Bar */}
                                            <Box
                                                width="100%"
                                                maxW="40px"
                                                height={`${Math.max(
                                                    barHeight,
                                                    value > 0 ? 5 : 2
                                                )}px`}
                                                bg="blue.500"
                                                borderRadius="md"
                                                title={`৳${value.toFixed(2)}`}
                                            />

                                            {/* Date */}
                                            <Text
                                                fontSize="9px"
                                                color="gray.500"
                                                mt={2}
                                                whiteSpace="nowrap"
                                            >
                                                {item.parsedDate.toLocaleDateString(
                                                    "en-US",
                                                    {
                                                        month: "short",
                                                        day: "numeric"
                                                    }
                                                )}
                                            </Text>

                                        </Flex>
                                    );
                                })}

                            </Flex>

                        </Box>
                    )}

                </Box>


                {/* 6 Month RECHARGE HISTORY */}
                <Box
                    p={5}
                    bg="white"
                    borderRadius="lg"
                    border="1px solid"
                    borderColor="gray.200"
                >

                    <Flex
                        justify="space-between"
                        align="center"
                        mb={4}
                    >
                        <Heading
                            size="sm"
                            color="blue.900"
                        >
                            Recharge History
                        </Heading>

                        <Text
                            color="gray.500"
                            fontSize="xs"
                        >
                            Last 6 Months
                        </Text>
                    </Flex>

                    {rechargeHistory.length === 0 ? (

                        <Text
                            color="gray.500"
                            fontSize="sm"
                        >
                            No recharge history available.
                        </Text>

                    ) : (

                        <Box
                            overflowX="auto"
                            maxH="280px"
                            overflowY="auto"
                        >

                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: "12px"
                                }}
                            >

                                <thead>
                                    <tr>

                                        <th
                                            style={{
                                                textAlign: "left",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Date
                                        </th>

                                        <th
                                            style={{
                                                textAlign: "right",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Amount
                                        </th>

                                        <th
                                            style={{
                                                textAlign: "center",
                                                padding: "8px",
                                                color: "#718096",
                                                fontWeight: "600",
                                                borderBottom:
                                                    "1px solid #E2E8F0"
                                            }}
                                        >
                                            Status
                                        </th>

                                    </tr>
                                </thead>

                                <tbody>

                                    {rechargeHistory
                                        .slice(0, 10)
                                        .map((item, index) => {

                                            const totalAmount =
                                                Number(
                                                    item.totalAmount || 0
                                                );

                                            const date =
                                                item.rechargeDate || "";

                                            return (
                                                <tr key={index}>

                                                    {/* Date */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        {date
                                                            ? new Date(
                                                                  date
                                                              ).toLocaleDateString(
                                                                  "en-US",
                                                                  {
                                                                      month: "short",
                                                                      day: "numeric"
                                                                  }
                                                              )
                                                            : "N/A"}
                                                    </td>

                                                    {/* Amount */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            textAlign: "right",
                                                            fontWeight: "bold",
                                                            color: "#16A34A",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        ৳{totalAmount.toFixed(2)}
                                                    </td>

                                                    {/* Status */}
                                                    <td
                                                        style={{
                                                            padding: "8px",
                                                            textAlign: "center",
                                                            color:
                                                                item.orderStatus ===
                                                                "Completed"
                                                                    ? "#16A34A"
                                                                    : "#718096",
                                                            fontWeight: "600",
                                                            borderBottom:
                                                                "1px solid #EDF2F7"
                                                        }}
                                                    >
                                                        {item.orderStatus || "N/A"}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </Box>
                    )}
                </Box>
            </SimpleGrid>
        </Box>


        {/* LEGAL DOCUMENTS */}
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Legal Documents
          </Heading>

          {documentsLoading ? (
            <Text color="gray.500">
              Loading documents...
            </Text>
          ) : documents.length === 0 ? (
            <Text color="gray.500">
              No documents have been uploaded for you.
            </Text>
          ) : (
            <Flex direction="column" gap={4}>
              {documents.map((document) => (
                <Flex
                  key={document._id}
                  justify="space-between"
                  align="center"
                  p={5}
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="lg"
                >
                  <Box>
                    <Text fontWeight="bold" fontSize="lg">
                      {document.documentName}
                    </Text>

                    <Text color="gray.500" fontSize="sm">
                      {document.originalFileName}
                    </Text>

                    <Text color="gray.500" fontSize="sm">
                      Uploaded by:{" "}
                      {document.landlord
                        ? `${document.landlord.first_name} ${document.landlord.last_name}`
                        : "Landlord"}
                    </Text>
                  </Box>

                  <Button
                    colorPalette="blue"
                    onClick={() =>
                      window.open(
                        `http://localhost:5001/api/documents/${document._id}/file`,
                        "_blank"
                      )
                    }
                  >
                    View Document
                  </Button>
                </Flex>
              ))}
            </Flex>
          )}
        </Box>

            {/* MAINTENANCE REQUEST */}

<Box
  bg="white"
  p={8}
  borderRadius="xl"
  boxShadow="md"
  mb={8}
>

<Heading size="md" color="blue.900" mb={6}>
  Maintenance Request
</Heading>


<form onSubmit={handleSubmitMaintenance}>

<VStack align="stretch" gap={5}>

<Box>
<Text mb={2} fontWeight="semibold">
Issue
</Text>

<Input
name="issue"
placeholder="Example: Water leakage"
value={maintenanceForm.issue}
onChange={handleMaintenanceInputChange}
required
/>

</Box>


<Box>

<Text mb={2} fontWeight="semibold">
Description
</Text>


<Textarea

name="description"

placeholder="Describe the problem..."

value={maintenanceForm.description}

onChange={handleMaintenanceInputChange}

required

minH="120px"

/>

</Box>


<Button

type="submit"

colorPalette="blue"

loading={submittingMaintenance}

loadingText="Submitting..."

>

Submit Maintenance Request

</Button>


</VStack>

</form>

</Box>


        {/* COMPLAINT MANAGEMENT */}
        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Complaint Management
          </Heading>

          <Box
            bg="gray.50"
            p={6}
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.200"
            mb={8}
          >
            <Heading size="sm" color="blue.900" mb={5}>
              Submit a Complaint
            </Heading>

            <form onSubmit={handleSubmitComplaint}>
              <VStack align="stretch" gap={5}>
                <Box>
                  <Text mb={2} fontWeight="semibold">
                    Complaint Title
                  </Text>

                  <Input
                    name="title"
                    placeholder="Example: Noisy neighbour"
                    value={complaintForm.title}
                    onChange={handleComplaintInputChange}
                    required
                    bg="white"
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="semibold">
                    Description
                  </Text>

                  <Textarea
                    name="description"
                    placeholder="Describe your complaint in detail..."
                    value={complaintForm.description}
                    onChange={handleComplaintInputChange}
                    resize="vertical"
                    minH="120px"
                    required
                    bg="white"
                  />
                </Box>

                <Button
                  type="submit"
                  colorPalette="blue"
                  loading={submittingComplaint}
                  loadingText="Submitting..."
                >
                  Submit Complaint
                </Button>
              </VStack>
            </form>
          </Box>

          <Heading size="sm" color="blue.900" mb={5}>
            My Complaints
          </Heading>

          {complaintsLoading ? (
            <Text color="gray.500">
              Loading complaints...
            </Text>
          ) : complaints.length === 0 ? (
            <Box
              p={8}
              textAlign="center"
              border="1px dashed"
              borderColor="gray.300"
              borderRadius="lg"
            >
              <Text color="gray.500">
                You have not submitted any complaints yet.
              </Text>
            </Box>
          ) : (
            <VStack align="stretch" gap={5}>
              {complaints.map((complaint) => (
                <Box
                  key={complaint._id}
                  p={6}
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="lg"
                  bg="white"
                >
                  <Flex
                    justify="space-between"
                    align={{ base: "flex-start", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={3}
                    mb={4}
                  >
                    <Box>
                      <Text fontWeight="bold" fontSize="lg">
                        {complaint.title}
                      </Text>

                      <Text color="gray.500" fontSize="sm">
                        {complaint.createdAt
                          ? new Date(
                              complaint.createdAt
                            ).toLocaleDateString()
                          : "Date unavailable"}
                      </Text>
                    </Box>

                    <Text
                      fontWeight="bold"
                      color={getStatusColor(complaint.status)}
                    >
                      {getStatusText(complaint.status)}
                    </Text>
                  </Flex>

                  <Box
                    bg="gray.50"
                    p={4}
                    borderRadius="md"
                    mb={4}
                  >
                    <Text color="gray.500" fontSize="sm" mb={1}>
                      Complaint
                    </Text>

                    <Text>{complaint.description}</Text>
                  </Box>

                  {complaint.landlordResponse ? (
                    <Box
                      bg="blue.50"
                      p={4}
                      borderRadius="md"
                      border="1px solid"
                      borderColor="blue.200"
                    >
                      <Text
                        color="blue.900"
                        fontWeight="bold"
                        mb={1}
                      >
                        Landlord Response
                      </Text>

                      <Text color="gray.700">
                        {complaint.landlordResponse}
                      </Text>
                    </Box>
                  ) : (
                    <Text color="gray.500" fontSize="sm">
                      The landlord has not responded yet.
                    </Text>
                  )}

                  {complaint.resolvedAt && (
                    <Text color="green.600" fontSize="sm" mt={4}>
                      Resolved on:{" "}
                      {new Date(
                        complaint.resolvedAt
                      ).toLocaleDateString()}
                    </Text>
                  )}
                </Box>
              ))}
            </VStack>
          )}
        </Box>

        {/* =====================================================
            RATING AND REVIEW SYSTEM
        ===================================================== */}

        <Box
          bg="white"
          p={8}
          borderRadius="xl"
          boxShadow="md"
          mb={8}
        >
          <Heading size="md" color="blue.900" mb={6}>
            Building Rating & Reviews
          </Heading>

          {/* OVERALL RATING */}

          <Box
            bg="blue.50"
            p={6}
            borderRadius="lg"
            border="1px solid"
            borderColor="blue.200"
            mb={8}
          >
            <Text color="gray.600" mb={2}>
              Overall Building Rating
            </Text>

            <Flex
              align="center"
              gap={4}
              wrap="wrap"
            >
              <Text
                fontSize="4xl"
                fontWeight="bold"
                color="blue.900"
              >
                {Number(buildingRating || 0).toFixed(1)}
              </Text>

              <Box>
                {renderStars(Math.round(buildingRating || 0))}

                <Text
                  color="gray.500"
                  fontSize="sm"
                  mt={1}
                >
                  {totalReviews}{" "}
                  {totalReviews === 1
                    ? "review"
                    : "reviews"}
                </Text>
              </Box>
            </Flex>
          </Box>

          {/* MY REVIEW */}

          <Box
            bg="gray.50"
            p={6}
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.200"
            mb={8}
          >
            <Flex
              justify="space-between"
              align="center"
              mb={5}
              wrap="wrap"
              gap={3}
            >
              <Heading size="sm" color="blue.900">
                {myReview && !editingReview
                  ? "My Review"
                  : myReview
                  ? "Edit My Review"
                  : "Write a Review"}
              </Heading>

              {myReview && !editingReview && (
                <Button
                  variant="outline"
                  colorPalette="blue"
                  onClick={() => setEditingReview(true)}
                >
                  Edit Review
                </Button>
              )}
            </Flex>

            {reviewLoading ? (
              <Text color="gray.500">
                Loading your review...
              </Text>
            ) : myReview && !editingReview ? (
              <Box>
                <Flex
                  align="center"
                  gap={3}
                  mb={3}
                >
                  {renderStars(myReview.rating)}
                  <Text
                    color="gray.500"
                    fontSize="sm"
                  >
                    {myReview.updatedAt
                      ? new Date(
                          myReview.updatedAt
                        ).toLocaleDateString()
                      : ""}
                  </Text>
                </Flex>

                <Text color="gray.700">
                  {myReview.review}
                </Text>

                <Text
                  color="gray.500"
                  fontSize="sm"
                  mt={3}
                >
                  Your identity is hidden from other users.
                </Text>
              </Box>
            ) : (
              <form onSubmit={handleSubmitReview}>
                <VStack align="stretch" gap={5}>
                  <Box>
                    <Text
                      fontWeight="semibold"
                      mb={2}
                    >
                      Your Rating
                    </Text>

                    {renderStars(
                      reviewForm.rating,
                      true
                    )}

                    <Text
                      color="gray.500"
                      fontSize="sm"
                      mt={2}
                    >
                      Select between 1 and 5 stars.
                    </Text>
                  </Box>

                  <Box>
                    <Text
                      fontWeight="semibold"
                      mb={2}
                    >
                      Your Review
                    </Text>

                    <Textarea
                      placeholder="Share your experience living in this building..."
                      value={reviewForm.review}
                      onChange={handleReviewTextChange}
                      minH="120px"
                      resize="vertical"
                      bg="white"
                      required
                    />
                  </Box>

                  <HStack gap={3}>
                    <Button
                      type="submit"
                      colorPalette="blue"
                      loading={submittingReview}
                      loadingText={
                        myReview
                          ? "Updating..."
                          : "Submitting..."
                      }
                    >
                      {myReview
                        ? "Update Review"
                        : "Submit Review"}
                    </Button>

                    {myReview && editingReview && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={cancelReviewEdit}
                      >
                        Cancel
                      </Button>
                    )}
                  </HStack>

                  <Text
                    color="gray.500"
                    fontSize="sm"
                  >
                    Your name will not be shown with the
                    review. Other users will see the reviewer
                    as "Tenant".
                  </Text>
                </VStack>
              </form>
            )}
          </Box>

          {/* OTHER REVIEWS */}

          <Heading
            size="sm"
            color="blue.900"
            mb={5}
          >
            Reviews From Tenants
          </Heading>

          {reviewsLoading ? (
            <Text color="gray.500">
              Loading reviews...
            </Text>
          ) : buildingReviews.length === 0 ? (
            <Box
              p={8}
              textAlign="center"
              border="1px dashed"
              borderColor="gray.300"
              borderRadius="lg"
            >
              <Text color="gray.500">
                No reviews have been submitted for this
                building yet.
              </Text>
            </Box>
          ) : (
            <VStack align="stretch" gap={5}>
              {buildingReviews.map((item) => (
                <Box
                  key={item._id}
                  p={6}
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="lg"
                >
                  <Flex
                    justify="space-between"
                    align={{ base: "flex-start", md: "center" }}
                    direction={{ base: "column", md: "row" }}
                    gap={3}
                    mb={3}
                  >
                    <Box>
                      <Text
                        fontWeight="bold"
                        color="blue.900"
                      >
                        Tenant
                      </Text>

                      {renderStars(item.rating)}
                    </Box>

                    <Text
                      color="gray.500"
                      fontSize="sm"
                    >
                      {item.createdAt
                        ? new Date(
                            item.createdAt
                          ).toLocaleDateString()
                        : ""}
                    </Text>
                  </Flex>

                  <Text color="gray.700">
                    {item.review}
                  </Text>
                </Box>
              ))}
            </VStack>
          )}
        </Box>

      </Box>
    </Box>
  );
};

export default TenantDashboard;