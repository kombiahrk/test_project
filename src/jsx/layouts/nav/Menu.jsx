import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_URLS } from "../../constant/Constants";
import { TOKEN } from "../../constant/Token";

export const useMenuList = () => {
  const [menuList, setMenuList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    const tokenDetails = tokenDetailsString ? JSON.parse(tokenDetailsString) : null;
    const userType = tokenDetails?.userType || null;
    const userEmail = tokenDetails?.email || "unknown_user"; // unique cache key

    const cacheKey = `userMenus_${userEmail}`; // e.g., userMenus_admin@abc.com
    const cachedMenus = localStorage.getItem(cacheKey);

    // ✅ Use cached menus if available and valid
    if (cachedMenus) {
      try {
        setMenuList(JSON.parse(cachedMenus));
        setLoading(false);
        return;
      } catch {
        localStorage.removeItem(cacheKey);
      }
    }

    const fetchMenus = async () => {
      try {
        const response = await axios.get(API_URLS.GET_SELECTED_MENUS, {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        });

        if (response.data.status) {
          let dynamicMenus = response.data.data.map((menu) => {
            let menuTo = menu.to;
            if (menu.title.toLowerCase() === "dashboard") {
              menuTo =
                userType === "staff"
                  ? "/staff-dashboard"
                  : "/admin-dashboard";
            }

            return {
              title: menu.title,
              to: menuTo,
              iconStyle: menu.icon ? <i className={menu.icon} /> : null,
              content:
                menu.content?.length > 0
                  ? menu.content.map((child) => ({
                      title: child.title,
                      to: child.to,
                      iconStyle: child.icon ? <i className={child.icon} /> : null,
                    }))
                  : [],
            };
          });

          // ✅ Store per-user cache
          localStorage.setItem(cacheKey, JSON.stringify(dynamicMenus));

          setMenuList(dynamicMenus);
        } else {
          setMenuList([]);
          localStorage.removeItem(cacheKey);
        }
      } catch (error) {
        console.error("Error loading menus:", error);
        setMenuList([]);
        localStorage.removeItem(cacheKey);
      } finally {
        setLoading(false);
      }
    };

    fetchMenus();
  }, []);

  return { menuList, loading };
};
