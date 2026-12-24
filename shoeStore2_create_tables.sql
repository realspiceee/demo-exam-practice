USE [master]
GO
/****** Object:  Database [shoeStore2]    Script Date: 24.12.2026 16:25:27 ******/
CREATE DATABASE [shoeStore2]
 CONTAINMENT = NONE
 ON  PRIMARY 
( NAME = N'shoeStore2', FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16\SQLEXPRESS\MSSQL\DATA\shoeStore2.mdf' , SIZE = 8192KB , MAXSIZE = UNLIMITED, FILEGROWTH = 65536KB )
 LOG ON 
( NAME = N'shoeStore2_log', FILENAME = N'C:\Program Files\Microsoft SQL Server\MSSQL16\SQLEXPRESS\MSSQL\DATA\shoeStore2_log.ldf' , SIZE = 8192KB , MAXSIZE = 2048GB , FILEGROWTH = 65536KB )
 WITH CATALOG_COLLATION = DATABASE_DEFAULT, LEDGER = OFF
GO
ALTER DATABASE [shoeStore2] SET COMPATIBILITY_LEVEL = 160
GO
IF (1 = FULLTEXTSERVICEPROPERTY('IsFullTextInstalled'))
begin
EXEC [shoeStore2].[dbo].[sp_fulltext_database] @action = 'enable'
end
GO
ALTER DATABASE [shoeStore2] SET ANSI_NULL_DEFAULT OFF 
GO
ALTER DATABASE [shoeStore2] SET ANSI_NULLS OFF 
GO
ALTER DATABASE [shoeStore2] SET ANSI_PADDING OFF 
GO
ALTER DATABASE [shoeStore2] SET ANSI_WARNINGS OFF 
GO
ALTER DATABASE [shoeStore2] SET ARITHABORT OFF 
GO
ALTER DATABASE [shoeStore2] SET AUTO_CLOSE OFF 
GO
ALTER DATABASE [shoeStore2] SET AUTO_SHRINK OFF 
GO
ALTER DATABASE [shoeStore2] SET AUTO_UPDATE_STATISTICS ON 
GO
ALTER DATABASE [shoeStore2] SET CURSOR_CLOSE_ON_COMMIT OFF 
GO
ALTER DATABASE [shoeStore2] SET CURSOR_DEFAULT  GLOBAL 
GO
ALTER DATABASE [shoeStore2] SET CONCAT_NULL_YIELDS_NULL OFF 
GO
ALTER DATABASE [shoeStore2] SET NUMERIC_ROUNDABORT OFF 
GO
ALTER DATABASE [shoeStore2] SET QUOTED_IDENTIFIER OFF 
GO
ALTER DATABASE [shoeStore2] SET RECURSIVE_TRIGGERS OFF 
GO
ALTER DATABASE [shoeStore2] SET  DISABLE_BROKER 
GO
ALTER DATABASE [shoeStore2] SET AUTO_UPDATE_STATISTICS_ASYNC OFF 
GO
ALTER DATABASE [shoeStore2] SET DATE_CORRELATION_OPTIMIZATION OFF 
GO
ALTER DATABASE [shoeStore2] SET TRUSTWORTHY OFF 
GO
ALTER DATABASE [shoeStore2] SET ALLOW_SNAPSHOT_ISOLATION OFF 
GO
ALTER DATABASE [shoeStore2] SET PARAMETERIZATION SIMPLE 
GO
ALTER DATABASE [shoeStore2] SET READ_COMMITTED_SNAPSHOT OFF 
GO
ALTER DATABASE [shoeStore2] SET HONOR_BROKER_PRIORITY OFF 
GO
ALTER DATABASE [shoeStore2] SET RECOVERY FULL 
GO
ALTER DATABASE [shoeStore2] SET  MULTI_USER 
GO
ALTER DATABASE [shoeStore2] SET PAGE_VERIFY CHECKSUM  
GO
ALTER DATABASE [shoeStore2] SET DB_CHAINING OFF 
GO
ALTER DATABASE [shoeStore2] SET FILESTREAM( NON_TRANSACTED_ACCESS = OFF ) 
GO
ALTER DATABASE [shoeStore2] SET TARGET_RECOVERY_TIME = 60 SECONDS 
GO
ALTER DATABASE [shoeStore2] SET DELAYED_DURABILITY = DISABLED 
GO
ALTER DATABASE [shoeStore2] SET ACCELERATED_DATABASE_RECOVERY = OFF  
GO
ALTER DATABASE [shoeStore2] SET QUERY_STORE = ON
GO
ALTER DATABASE [shoeStore2] SET QUERY_STORE (OPERATION_MODE = READ_WRITE, CLEANUP_POLICY = (STALE_QUERY_THRESHOLD_DAYS = 30), DATA_FLUSH_INTERVAL_SECONDS = 900, INTERVAL_LENGTH_MINUTES = 60, MAX_STORAGE_SIZE_MB = 1000, QUERY_CAPTURE_MODE = AUTO, SIZE_BASED_CLEANUP_MODE = AUTO, MAX_PLANS_PER_QUERY = 200, WAIT_STATS_CAPTURE_MODE = ON)
GO
USE [shoeStore2]
GO
/****** Object:  User [xenia]    Script Date: 24.12.2026 16:25:27 ******/
CREATE USER [xenia] FOR LOGIN [xenia] WITH DEFAULT_SCHEMA=[dbo]
GO
/****** Object:  User [test]    Script Date: 24.12.2026 16:25:27 ******/
CREATE USER [test] WITHOUT LOGIN WITH DEFAULT_SCHEMA=[dbo]
GO
ALTER ROLE [db_datareader] ADD MEMBER [xenia]
GO
ALTER ROLE [db_datawriter] ADD MEMBER [xenia]
GO
ALTER ROLE [db_datareader] ADD MEMBER [test]
GO
ALTER ROLE [db_datawriter] ADD MEMBER [test]
GO
/****** Object:  Table [dbo].[category]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[category](
	[id] [int] NOT NULL,
	[name] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_category] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[delivery_points]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[delivery_points](
	[id] [int] NOT NULL,
	[address] [nvarchar](100) NOT NULL,
 CONSTRAINT [PK_delivery_points] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[order_items]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[order_items](
	[id] [int] NOT NULL,
	[order_number] [int] NOT NULL,
	[article] [nvarchar](50) NOT NULL,
	[amount] [tinyint] NOT NULL,
 CONSTRAINT [PK_user_import.xlsx - order_items] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[orders]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[orders](
	[order_number] [int] NOT NULL,
	[order_date] [date] NOT NULL,
	[delivery_date] [date] NULL,
	[dp_id] [int] NULL,
	[client_id] [int] NOT NULL,
	[code] [smallint] NULL,
	[status_id] [int] NOT NULL,
 CONSTRAINT [PK_orders] PRIMARY KEY CLUSTERED 
(
	[order_number] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[producer]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[producer](
	[id] [int] NOT NULL,
	[name] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_producer] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[products]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[products](
	[article] [nvarchar](50) NOT NULL,
	[name] [nvarchar](50) NOT NULL,
	[unit_id] [int] NOT NULL,
	[price] [decimal](10, 2) NOT NULL,
	[supplier_id] [int] NOT NULL,
	[producer_id] [int] NOT NULL,
	[category_id] [int] NOT NULL,
	[discount] [tinyint] NOT NULL,
	[amount] [tinyint] NOT NULL,
	[description] [nvarchar](100) NOT NULL,
	[image] [nvarchar](100) NULL,
 CONSTRAINT [PK_products_1] PRIMARY KEY CLUSTERED 
(
	[article] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[roles]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[roles](
	[id] [int] NOT NULL,
	[name] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_roles] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[status]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[status](
	[id] [int] NOT NULL,
	[name] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_status] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[supplier]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[supplier](
	[id] [int] NOT NULL,
	[name] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_supplier] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[units]    Script Date: 24.12.2026 16:25:27 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[units](
	[id] [int] NOT NULL,
	[value] [nvarchar](50) NOT NULL,
 CONSTRAINT [PK_units] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[users](
	[id] [int] NOT NULL,
	[role_id] [int] NOT NULL,
	[surname] [nvarchar](50) NOT NULL,
	[name] [nvarchar](50) NOT NULL,
	[patronymic] [nvarchar](50) NULL,
	[login] [nvarchar](50) NOT NULL,
	[pass] [nvarchar](60) NOT NULL,
 CONSTRAINT [PK_users.] PRIMARY KEY CLUSTERED 
(
	[id] ASC)
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[order_items]  WITH CHECK ADD  CONSTRAINT [FK_order_items_orders] FOREIGN KEY([order_number])
REFERENCES [dbo].[orders] ([order_number])
GO
ALTER TABLE [dbo].[order_items] CHECK CONSTRAINT [FK_order_items_orders]
GO
ALTER TABLE [dbo].[order_items]  WITH CHECK ADD  CONSTRAINT [FK_order_items_products] FOREIGN KEY([article])
REFERENCES [dbo].[products] ([article])
GO
ALTER TABLE [dbo].[order_items] CHECK CONSTRAINT [FK_order_items_products]
GO
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [FK_orders_delivery_points] FOREIGN KEY([dp_id])
REFERENCES [dbo].[delivery_points] ([id])
GO
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [FK_orders_delivery_points]
GO
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [FK_orders_status] FOREIGN KEY([status_id])
REFERENCES [dbo].[status] ([id])
GO
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [FK_orders_status]
GO
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [FK_orders_users.]
FOREIGN KEY([client_id]) REFERENCES [dbo].[users] ([id])
GO
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [FK_orders_users.]
GO
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [FK_products_category] FOREIGN KEY([category_id])
REFERENCES [dbo].[category] ([id])
GO
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [FK_products_category]
GO
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [FK_products_producer] FOREIGN KEY([producer_id])
REFERENCES [dbo].[producer] ([id])
GO
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [FK_products_producer]
GO
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [FK_products_supplier] FOREIGN KEY([supplier_id])
REFERENCES [dbo].[supplier] ([id])
GO
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [FK_products_supplier]
GO
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [FK_products_units] FOREIGN KEY([unit_id])
REFERENCES [dbo].[units] ([id])
GO
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [FK_products_units]
GO
ALTER TABLE [dbo].[users]  WITH CHECK ADD  CONSTRAINT [FK_users._roles] FOREIGN KEY([role_id])
REFERENCES [dbo].[roles] ([id])
GO
ALTER TABLE [dbo].[users] CHECK CONSTRAINT [FK_users._roles]
GO
USE [master]
GO
ALTER DATABASE [shoeStore2] SET  READ_WRITE 
GO
