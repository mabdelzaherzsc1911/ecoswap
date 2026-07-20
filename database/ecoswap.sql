-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 19, 2026 at 04:47 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecoswap`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `img` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `img`) VALUES
(1, 'Electronics', 'electronics.jpg'),
(2, 'Clothes', 'clothes.jpg'),
(3, 'Books', 'books.jpg'),
(4, 'Furniture', 'furniture.jpg'),
(5, 'Jewelry', 'jewelry.jpg'),
(6, 'Sports', 'sports.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `chats`
--

CREATE TABLE `chats` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `chats`
--

INSERT INTO `chats` (`id`, `sender_id`, `receiver_id`, `created_at`) VALUES
(1, 2, 4, '2026-07-14 18:07:34'),
(2, 2, 2, '2026-07-15 12:52:25'),
(3, 3, 4, '2026-07-15 13:05:39'),
(4, 6, 2, '2026-07-15 14:44:50'),
(5, 2, 3, '2026-07-15 14:52:57'),
(6, 6, 3, '2026-07-15 14:55:21'),
(7, 4, 4, '2026-07-15 14:57:52');

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

CREATE TABLE `items` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `swap_performance` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `item_condition` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('Available','Pending','Swapped') DEFAULT 'Available'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `items`
--

INSERT INTO `items` (`id`, `user_id`, `title`, `category`, `swap_performance`, `location`, `item_condition`, `description`, `image`, `created_at`, `status`) VALUES
(13, 2, 'jeans', 'Clothes', 'mmsss', 'dddcce', 'Used', 'wdwjkfe', '1783961836jeans.jfif', '2026-07-13 16:57:16', ''),
(16, 2, 'football', 'Sports', 'net', 'alex', 'Like new', 'good football', '1783966531football.jfif', '2026-07-13 18:15:31', 'Available'),
(17, 2, 'desk', 'Furniture', 'chair', 'octobor', 'Good', 'goooood', '1783967093', '2026-07-13 18:24:53', 'Available'),
(23, 3, 'iphone', 'Electronics', 'watch', 'cairo', 'Good', 'goooood', '1784122254', '2026-07-15 13:30:54', 'Available'),
(31, 3, 'RING', 'Jewelry', 'jeans', 'mun', 'Good', 'ring', '1784383832_0.jfif', '2026-07-18 14:10:32', ''),
(32, 3, 'aipodes', 'Electronics', 'watch', 'cairo', 'Like new', 'good airpodes for daily use', '1784408260_0.jfif', '2026-07-18 20:57:40', ''),
(33, 4, 'Apple watch', 'Electronics', 'airpodes', 'giza', 'Like new', 'watch', '1784408352_0.jfif', '2026-07-18 20:59:12', '');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `chat_id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `item_id` int(11) DEFAULT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `chat_id`, `sender_id`, `item_id`, `message`, `is_read`, `created_at`) VALUES
(1, 1, 2, NULL, 'hi', 1, '2026-07-14 18:07:34'),
(2, 1, 2, NULL, 'hi', 1, '2026-07-14 18:07:38'),
(3, 1, 2, NULL, 'hi', 1, '2026-07-14 18:10:25'),
(4, 1, 2, NULL, 'hi', 1, '2026-07-14 18:11:16'),
(5, 1, 2, NULL, ',', 1, '2026-07-14 18:13:43'),
(6, 1, 2, NULL, '..', 1, '2026-07-14 18:14:40'),
(7, 1, 2, NULL, '..', 1, '2026-07-14 18:19:40'),
(8, 1, 4, 17, 'hi', 1, '2026-07-14 18:23:57'),
(9, 1, 2, NULL, 'm', 1, '2026-07-14 18:24:43'),
(10, 1, 2, NULL, 'h', 1, '2026-07-14 19:26:08'),
(11, 1, 2, NULL, '.', 1, '2026-07-14 19:32:15'),
(12, 1, 2, NULL, 'hi', 1, '2026-07-14 19:39:37'),
(13, 1, 2, NULL, 'زز', 1, '2026-07-14 19:42:50'),
(14, 1, 2, NULL, 'hi', 1, '2026-07-14 19:49:54'),
(15, 1, 2, NULL, 'hi', 1, '2026-07-14 19:50:22'),
(16, 1, 2, NULL, 'hi', 1, '2026-07-14 19:55:21'),
(17, 1, 2, NULL, 'hi', 1, '2026-07-14 19:55:26'),
(18, 1, 2, NULL, 'hi', 1, '2026-07-14 19:58:33'),
(19, 1, 2, NULL, 'hi', 1, '2026-07-14 20:04:53'),
(20, 1, 2, NULL, 'hi', 1, '2026-07-14 20:06:55'),
(21, 1, 2, NULL, 'hi', 1, '2026-07-14 20:07:05'),
(22, 1, 2, NULL, 'hi', 1, '2026-07-14 20:07:15'),
(23, 1, 2, NULL, 'hi', 1, '2026-07-14 20:10:05'),
(24, 1, 2, NULL, 'hi', 1, '2026-07-14 20:12:42'),
(25, 1, 2, NULL, 'hi', 1, '2026-07-14 20:12:48'),
(26, 1, 2, NULL, 'hi', 1, '2026-07-15 12:35:54'),
(27, 1, 2, NULL, 'hi', 1, '2026-07-15 12:46:56'),
(28, 1, 2, NULL, 'hi', 1, '2026-07-15 12:47:49'),
(29, 1, 2, NULL, 'hi', 1, '2026-07-15 12:48:51'),
(30, 1, 2, NULL, 'hi', 1, '2026-07-15 12:50:49'),
(31, 1, 2, NULL, 'hi', 1, '2026-07-15 12:51:44'),
(32, 2, 2, 17, 'hi', 1, '2026-07-15 12:52:25'),
(33, 2, 2, 17, 'hi', 1, '2026-07-15 12:53:00'),
(34, 2, 2, 17, 'hi', 1, '2026-07-15 12:53:48'),
(35, 2, 2, 17, 'hi', 1, '2026-07-15 13:00:12'),
(36, 2, 2, 17, 'hi', 1, '2026-07-15 13:01:15'),
(37, 2, 2, NULL, 'hi', 1, '2026-07-15 13:01:26'),
(38, 1, 2, NULL, 'hi', 1, '2026-07-15 13:01:57'),
(39, 1, 4, NULL, ',', 1, '2026-07-15 13:02:50'),
(40, 1, 4, NULL, 'what do you want', 1, '2026-07-15 13:02:58'),
(41, 2, 2, NULL, '.', 1, '2026-07-15 13:04:46'),
(42, 3, 3, NULL, 'i want this', 1, '2026-07-15 13:05:39'),
(43, 3, 4, NULL, 'ok', 1, '2026-07-15 13:06:15'),
(44, 3, 4, NULL, 'what do u wnt', 1, '2026-07-15 13:15:21'),
(45, 3, 3, NULL, 'i waant swap', 1, '2026-07-15 13:19:04'),
(46, 1, 4, NULL, '.,,', 1, '2026-07-15 13:21:43'),
(47, 3, 4, NULL, 'ok', 1, '2026-07-15 13:21:53'),
(48, 3, 3, NULL, 'ok', 1, '2026-07-15 13:22:06'),
(49, 3, 4, NULL, '.', 1, '2026-07-15 13:29:06'),
(50, 3, 4, NULL, '..', 1, '2026-07-15 13:29:28'),
(51, 4, 6, 13, 'hi', 1, '2026-07-15 14:44:50'),
(52, 4, 2, NULL, 'hi', 1, '2026-07-15 14:49:40'),
(53, 2, 2, NULL, ',,', 1, '2026-07-15 14:50:24'),
(54, 1, 2, NULL, '.', 1, '2026-07-15 14:50:38'),
(55, 5, 2, NULL, '..', 1, '2026-07-15 14:52:57'),
(56, 4, 6, NULL, '.', 1, '2026-07-15 14:53:55'),
(57, 3, 3, NULL, '.', 1, '2026-07-15 14:54:55'),
(58, 6, 6, NULL, '.', 1, '2026-07-15 14:55:21'),
(59, 7, 4, NULL, '..', 1, '2026-07-15 14:57:52'),
(60, 3, 4, NULL, '..', 1, '2026-07-15 14:57:55'),
(61, 5, 3, NULL, '..', 1, '2026-07-15 14:58:12'),
(62, 3, 3, NULL, 'hi', 1, '2026-07-15 14:58:45'),
(63, 3, 4, NULL, 'hi', 1, '2026-07-18 13:51:25');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `type` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `link` varchar(255) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `message`, `link`, `is_read`, `created_at`) VALUES
(1, 2, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-15 13:21:43'),
(2, 3, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-15 13:21:53'),
(3, 4, 'chat', 'New Message', 'yousef sent you a message', '/user-chat/3', 1, '2026-07-15 13:22:06'),
(4, 3, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-15 13:29:06'),
(6, 4, 'swap-incoming', 'New Swap Request', ' wants to swap for your item \"racket\"', '/requests', 1, '2026-07-15 14:04:03'),
(7, 4, 'swap-incoming', 'New Swap Request', 'yousef wants to swap for your item \"racket\"', '/requests', 1, '2026-07-15 14:09:28'),
(8, 3, 'swap-incoming', 'New Swap Request', 'mariamahmed wants to swap for your item \"iphone\"', '/requests', 1, '2026-07-15 14:13:44'),
(9, 2, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/6', 1, '2026-07-15 14:44:50'),
(10, 3, 'swap-incoming', 'New Swap Request', 'mariamahmed wants to swap for your item \"iphone\"', '/requests', 1, '2026-07-15 14:49:14'),
(11, 6, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/2', 1, '2026-07-15 14:49:40'),
(12, 2, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/2', 1, '2026-07-15 14:50:24'),
(13, 4, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/2', 1, '2026-07-15 14:50:38'),
(14, 3, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/2', 1, '2026-07-15 14:52:57'),
(15, 2, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/6', 1, '2026-07-15 14:53:55'),
(16, 4, 'chat', 'New Message', 'yousef sent you a message', '/user-chat/3', 1, '2026-07-15 14:54:55'),
(17, 3, 'chat', 'New Message', 'Mariam Abdelzaher Aboelazm sent you a message', '/user-chat/6', 1, '2026-07-15 14:55:21'),
(18, 4, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-15 14:57:52'),
(19, 3, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-15 14:57:55'),
(20, 2, 'chat', 'New Message', 'yousef sent you a message', '/user-chat/3', 1, '2026-07-15 14:58:12'),
(21, 4, 'chat', 'New Message', 'yousef sent you a message', '/user-chat/3', 1, '2026-07-15 14:58:45'),
(22, 4, 'swap-incoming', 'New Swap Request', 'yousef wants to swap for your item \"racket\"', '/requests', 1, '2026-07-15 14:58:54'),
(23, 3, 'swap-incoming', 'New Swap Request', 'mariamahmed wants to swap for your item \"iphone\"', '/requests', 1, '2026-07-15 14:59:08'),
(24, 3, 'swap-incoming', 'New Swap Request', 'mariamahmed wants to swap for your item \"watch\"', '/requests', 1, '2026-07-16 20:59:36'),
(25, 3, 'chat', 'New Message', 'mariamahmed sent you a message', '/user-chat/4', 1, '2026-07-18 13:51:25'),
(26, 4, 'swap-incoming', 'New Swap Request', 'yousef wants to swap for your item \"airpodes\"', '/requests', 1, '2026-07-18 14:08:27'),
(27, 3, 'swap-incoming', 'New Swap Request', 'Mariam Abdelzaher Aboelazm wants to swap for your item \"RING\"', '/requests', 1, '2026-07-18 14:10:48'),
(28, 4, 'swap-incoming', 'New Swap Request', 'yousef wants to swap for your item \"airpodes\"', '/requests', 0, '2026-07-18 14:18:44'),
(29, 3, 'swap-incoming', 'New Swap Request', 'mariamahmed wants to swap for your item \"aipodes\"', '/requests', 1, '2026-07-18 20:59:25');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `description`, `category`, `image`, `created_at`) VALUES
(1, 'iPhone 14', 'Excellent condition', 'Electronics', 'iphone.jpg', '2026-07-07 10:58:04'),
(2, 'Samsung TV', '42 inch Smart TV', 'Electronics', 'tv.jpg', '2026-07-07 10:58:04'),
(3, 'Gold Necklace', '24K Gold', 'Jewelry', 'necklace.jpg', '2026-07-07 10:58:04'),
(4, 'Football', 'Nike Football', 'Sports', 'football.jpg', '2026-07-07 10:58:04'),
(5, 'Mountain Bike', 'Used only 6 months', 'Sports', 'bike.jpg', '2026-07-07 10:58:04'),
(6, 'Novel Collection', '10 novels', 'Books', 'books.jpg', '2026-07-07 10:58:04'),
(7, 'Wooden Chair', 'Office chair', 'Furniture', 'chair.jpg', '2026-07-07 10:58:04'),
(10, 'Samsung Galaxy S23', 'Like new', 'Electronics', 's23.jpg', '2026-07-07 11:17:41'),
(11, 'MacBook Air M2', '8GB RAM, 256GB SSD', 'Electronics', 'macbook.jpg', '2026-07-07 11:17:41'),
(12, 'Nike Running Shoes', 'Size 42', 'Sports', 'nike-shoes.jpg', '2026-07-07 11:17:41'),
(14, 'Tennis Racket', 'Wilson Pro', 'Sports', 'racket.jpg', '2026-07-07 11:17:41'),
(16, 'Silver Ring', 'Sterling Silver', 'Jewelry', 'ring.jpg', '2026-07-07 11:17:41'),
(17, 'Leather Jacket', 'Black, Medium', 'Clothes', 'jacket.jpg', '2026-07-07 11:17:41'),
(18, 'Blue Jeans', 'Slim Fit', 'Clothes', 'jeans.jpg', '2026-07-07 11:17:41'),
(19, 'Harry Potter Collection', 'Complete Set', 'Books', 'harrypotter.jpg', '2026-07-07 11:17:41'),
(20, 'Clean Code', 'Robert C. Martin', 'Books', 'cleancode.jpg', '2026-07-07 11:17:41'),
(22, 'Wooden Desk', '120×60 cm', 'Furniture', 'desk.jpg', '2026-07-07 11:17:41');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

CREATE TABLE `product_images` (
  `id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `image` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `item_id`, `image`) VALUES
(18, 31, '1784383832_0.jfif'),
(19, 31, '1784383832_1.jfif'),
(20, 31, '1784383832_2.jfif'),
(21, 32, '1784408260_0.jfif'),
(22, 32, '1784408260_1.jfif'),
(23, 32, '1784408260_2.jfif'),
(24, 33, '1784408352_0.jfif'),
(25, 33, '1784408352_1.jfif'),
(26, 33, '1784408352_2.jfif');

-- --------------------------------------------------------

--
-- Table structure for table `successful_swaps`
--

CREATE TABLE `successful_swaps` (
  `id` int(11) NOT NULL,
  `requester_id` int(11) NOT NULL,
  `owner_id` int(11) NOT NULL,
  `offered_product_id` int(11) NOT NULL,
  `wanted_product_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `swaps`
--

CREATE TABLE `swaps` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `swaps`
--

INSERT INTO `swaps` (`id`, `title`, `created_at`, `image`) VALUES
(6, 'jeans swapped for RING', '2026-07-18 14:27:11', '1783961836jeans.jfif'),
(7, 'Apple watch swapped for aipodes', '2026-07-18 20:59:34', '1784408352_0.jfif');

-- --------------------------------------------------------

--
-- Table structure for table `swap_requests`
--

CREATE TABLE `swap_requests` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `wanted_product_id` int(11) NOT NULL,
  `offered_product_id` int(11) NOT NULL,
  `status` varchar(20) DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `swap_requests`
--

INSERT INTO `swap_requests` (`id`, `user_id`, `wanted_product_id`, `offered_product_id`, `status`, `created_at`) VALUES
(30, 2, 31, 13, 'Accepted', '2026-07-18 14:10:48'),
(34, 4, 32, 33, 'Accepted', '2026-07-18 20:59:25');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `img` varchar(255) NOT NULL,
  `role` enum('user','admin','','') NOT NULL DEFAULT current_timestamp(),
  `token` varchar(255) NOT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `about_me` text DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `bio` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `img`, `role`, `token`, `reset_token`, `reset_expires`, `phone`, `about_me`, `location`, `bio`) VALUES
(1, 'Mariam', 'mariam@gmail.com', '$2y$10$8GRr1jWYzLyvUM98MA0K..iNQEmyWMEasVgyWSRrdUJegcr5SLglC', '', '', '7d72bb6dc5ac6ada2a19e1b62487e2a8f047df5bf8081d5e0d4dc30ec3ea8165', NULL, NULL, NULL, NULL, NULL, NULL),
(2, 'Mariam Abdelzaher Aboelazm', 'mariamabdelzaher67@gmail.com', '$2y$10$hlVvSvIfiaTYS23gcw0o7OV6vGVd72MO7vonU8QB10DfuA/dsShX.', '1784126879_9889.jpg', '', '588046a92d3d46c8d0d28d064b7f2db689687a4f16a00b2d3826804d291f3f89', NULL, '2026-07-19 16:30:25', '01009383652', NULL, 'tanta', ''),
(3, 'yousef', 'you@gmail.com', '$2y$10$W1Oy2Z2QJxDMyaYifshJPecmirDeviyYqIiM6Eod8GZYFPz1E.JZi', '1784126938_8327.jpg', '', '36c882af8180968b12d818abb5a1243199f9c63a1c5e01268093725a30214b19', NULL, '2026-07-19 16:37:48', '+20 0100 20394', 'i am yousef', '', 'i am yousef'),
(4, 'mariamahmed', 'ma@gmail.com', '$2y$10$9/ult3s6drNB03jCqCJLZ.e.sZagRQT5qWTzHi3n2hhyCtaMks18O', '1783975200_9495.png', '', '94a62c9dce7ebb5e9a762f8cfebac19a97098aff258e3e6a5537bd3faf4a107e', NULL, NULL, '010023568', 'i am mariam , i am 22 years old', 'cairo', 'i am mariam , i am 22 years old'),
(5, 'Ahmed', 'ah@gmail.com', '$2y$10$jxb9gljb9s5ntUaeXcg3P.9/LjSxTREAaWHAx61dAFb7jxu9UByju', '', '', '', NULL, NULL, NULL, NULL, NULL, NULL),
(6, 'Mariam Abdelzaher Aboelazm', 'mariama@gmail.com', '$2y$10$ZLhqrpln90f17Mb0qdGMI.HzE3VM/J18Uf7OXDQ7Xqv5UurbovBDK', '1784126585_4809.jpg', '', '67c44a30a64a88d8adff62b713be8f17aae02b28f51cd0bfc04456de700647f3', NULL, NULL, NULL, NULL, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `chats`
--
ALTER TABLE `chats`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `receiver_id` (`receiver_id`);

--
-- Indexes for table `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `chat_id` (`chat_id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `product_id` (`item_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `item_id` (`item_id`);

--
-- Indexes for table `successful_swaps`
--
ALTER TABLE `successful_swaps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `swaps`
--
ALTER TABLE `swaps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `swap_requests`
--
ALTER TABLE `swap_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_swap_wanted` (`wanted_product_id`),
  ADD KEY `fk_swap_offered` (`offered_product_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `chats`
--
ALTER TABLE `chats`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `items`
--
ALTER TABLE `items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `successful_swaps`
--
ALTER TABLE `successful_swaps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `swaps`
--
ALTER TABLE `swaps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `swap_requests`
--
ALTER TABLE `swap_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `chats`
--
ALTER TABLE `chats`
  ADD CONSTRAINT `chats_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chats_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`chat_id`) REFERENCES `chats` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_3` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `swap_requests`
--
ALTER TABLE `swap_requests`
  ADD CONSTRAINT `fk_swap_offered` FOREIGN KEY (`offered_product_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_swap_wanted` FOREIGN KEY (`wanted_product_id`) REFERENCES `items` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
