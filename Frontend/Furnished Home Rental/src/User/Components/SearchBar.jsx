import React, { useState, useEffect, useContext } from "react";
import { FaSearch, FaUserFriends, FaCalendarAlt, FaMapMarkerAlt, FaMoneyBillWave, FaConciergeBell, FaPlus, FaMinus } from "react-icons/fa";
import { fetchPropertiesBySearch } from "./API/HomeCardData";
import { PropertyContext } from "../Context/HomeCardDataContext";
import { DatePicker, message, Tooltip, InputNumber, Select, Popover } from "antd";
import axios from "axios";
import "../../Styles/SearchBar.css";

const { RangePicker } = DatePicker;
const { Option } = Select;

const SearchBar = () => {
  const { setProperties } = useContext(PropertyContext);
  const [searchParams, setSearchParams] = useState({
    location: "",
    checkInDate: "",
    checkOutDate: "",
    adults: 1,
    minPrice: null,
    maxPrice: null,
    numBedrooms: null,
    propertyType: "Any",
    amenities: [],
  });
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
            const location = response.data.city || response.data.locality || `${latitude}, ${longitude}`;
            setSearchParams((prevParams) => ({
              ...prevParams,
              location,
            }));
          } catch (error) {
            console.error("Error fetching location name:", error);
          }
        },
        (error) => {
          console.error("Error fetching current location:", error);
        }
      );
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams((prevParams) => ({
      ...prevParams,
      [name]: value,
    }));
  };

  const handleDateChange = (dates) => {
    if (dates) {
      const [checkInDate, checkOutDate] = dates;
      setSearchParams((prevParams) => ({
        ...prevParams,
        checkInDate: checkInDate.format("YYYY-MM-DD"),
        checkOutDate: checkOutDate.format("YYYY-MM-DD"),
      }));
    } else {
      setSearchParams((prevParams) => ({
        ...prevParams,
        checkInDate: "",
        checkOutDate: "",
      }));
    }
  };

  const handleAdultsChange = (increment) => {
    setSearchParams((prevParams) => ({
      ...prevParams,
      adults: Math.max(1, prevParams.adults + increment),
    }));
  };

  const handleSearch = async () => {
    setSearching(true);
    localStorage.setItem("searchParams", JSON.stringify(searchParams));
    try {
      console.log("Sending search data:", searchParams);
      const paramsToSend = Object.fromEntries(
        Object.entries(searchParams).filter(([_, v]) => v != null && v !== "" && v !== "Any" && (Array.isArray(v) ? v.length > 0 : true))
      );

      const data = await fetchPropertiesBySearch(paramsToSend);
      setProperties(data);
    } catch (error) {
      console.error("Error fetching properties by search:", error);
    } finally {
      setSearching(false);
    }
  };

  const priceContent = (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <InputNumber
          placeholder="Min"
          min={0}
          onChange={(value) => setSearchParams(prev => ({ ...prev, minPrice: value }))}
          value={searchParams.minPrice}
          style={{ width: 100 }}
        />
        <span>-</span>
        <InputNumber
          placeholder="Max"
          min={0}
          onChange={(value) => setSearchParams(prev => ({ ...prev, maxPrice: value }))}
          value={searchParams.maxPrice}
          style={{ width: 100 }}
        />
      </div>
    </div>
  );

  const moreFiltersContent = (
    <div style={{ padding: 10, width: 300, display: 'flex', flexDirection: 'column', gap: 15 }}>
      <div>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: 5 }}>Bedrooms</label>
        <InputNumber
          min={0}
          placeholder="Min Bedrooms"
          style={{ width: '100%' }}
          onChange={(value) => setSearchParams(prev => ({ ...prev, numBedrooms: value }))}
          value={searchParams.numBedrooms}
        />
      </div>
      <div>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: 5 }}>Property Type</label>
        <Select
          defaultValue="Any"
          style={{ width: '100%' }}
          onChange={(value) => setSearchParams(prev => ({ ...prev, propertyType: value }))}
          value={searchParams.propertyType}
        >
          <Option value="Any">Any</Option>
          <Option value="apartment">Apartment</Option>
          <Option value="house">House</Option>

        </Select>
      </div>
      <div>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: 5 }}>Amenities</label>
        <Select
          mode="multiple"
          allowClear
          style={{ width: '100%' }}
          placeholder="Select amenities"
          onChange={(value) => setSearchParams(prev => ({ ...prev, amenities: value }))}
          value={searchParams.amenities}
        >
          <Option value="Wifi">Wifi</Option>
          <Option value="Air conditioning">Air conditioning</Option>
          <Option value="Gym">Gym</Option>
          <Option value="Pool">Pool</Option>
          <Option value="Kitchen">Kitchen</Option>
          <Option value="Parking">Parking</Option>
        </Select>
      </div>
    </div>
  );

  return (
    <div className="search-container">
      <div className="search-box">
        <div className="search-item">
          <FaMapMarkerAlt className="icon" />
          <input
            type="text"
            name="location"
            placeholder="Where are you going?"
            value={searchParams.location}
            onChange={handleInputChange}
          />
        </div>

        <div className="divider"></div>

        <div className="search-item">
          <FaCalendarAlt className="icon" />
          <RangePicker
            onChange={handleDateChange}
            className="date-picker"
            placeholder={["Check-in", "Check-out"]}
            variant="borderless"
            suffixIcon={null}
          />
        </div>

        <div className="divider"></div>

        <div className="search-item">
          <FaUserFriends className="icon" />
          <div className="adults-input">
            <button onClick={() => handleAdultsChange(-1)}><FaMinus size={10} /></button>
            <input
              type="text"
              name="adults"
              value={`${searchParams.adults} Guest${searchParams.adults > 1 ? 's' : ''}`}
              readOnly
            />
            <button onClick={() => handleAdultsChange(1)}><FaPlus size={10} /></button>
          </div>
        </div>

        <div className="divider"></div>

        <Popover content={priceContent} title="Price Range" trigger="click" placement="bottom">
          <div className="search-item">
            <FaMoneyBillWave className="icon" />
            <span style={{ color: '#333', fontSize: '15px', fontWeight: 500 }}>
              {searchParams.minPrice || searchParams.maxPrice ?
                `$${searchParams.minPrice || 0} - $${searchParams.maxPrice || 'Any'}` :
                "Price"}
            </span>
          </div>
        </Popover>

        <div className="divider"></div>

        <Popover content={moreFiltersContent} title="More Filters" trigger="click" placement="bottom">
          <div className="search-item">
            <FaConciergeBell className="icon" />
            <span style={{ color: '#333', fontSize: '15px', fontWeight: 500 }}>Filters</span>
          </div>
        </Popover>

        <button className={`search-btn ${searching ? 'expanded' : ''}`} onClick={handleSearch} disabled={searching}>
          {searching ? "Searching..." : <FaSearch />}
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
